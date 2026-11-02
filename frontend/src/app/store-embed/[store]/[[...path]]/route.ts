import { connection } from "next/server";
import { NextRequest, NextResponse } from "next/server";

import { LIVE_STORES, isViewStoreId } from "@/data/viewStores/stores";

const HOP_BY_HOP = new Set([
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailers",
  "transfer-encoding",
  "upgrade",
  "content-encoding",
  "content-length",
  "x-frame-options",
  "content-security-policy",
  "content-security-policy-report-only",
]);

function proxyPrefix(storeId: string): string {
  return `/store-embed/${storeId}`;
}

function rewriteHtml(html: string, storeId: string, origin: string): string {
  const prefix = proxyPrefix(storeId);
  const originHost = new URL(origin).host;

  let out = html;

  // Keep /cdn assets on the real storefront (CSS/fonts/images load fine cross-origin)
  const CDN_HTTPS = "%%VIEW_STORE_CDN_HTTPS%%";
  const CDN_HTTP = "%%VIEW_STORE_CDN_HTTP%%";
  const CDN_PROTO = "%%VIEW_STORE_CDN_PROTO%%";
  out = out.replaceAll(`https://${originHost}/cdn/`, CDN_HTTPS);
  out = out.replaceAll(`http://${originHost}/cdn/`, CDN_HTTP);
  out = out.replaceAll(`//${originHost}/cdn/`, CDN_PROTO);

  // Absolute + protocol-relative storefront page URLs → same-origin proxy
  out = out.replaceAll(origin, prefix);
  out = out.replaceAll(`https://${originHost}`, prefix);
  out = out.replaceAll(`http://${originHost}`, prefix);
  out = out.replaceAll(`//${originHost}`, prefix);

  out = out.replaceAll(CDN_HTTPS, `https://${originHost}/cdn/`);
  out = out.replaceAll(CDN_HTTP, `https://${originHost}/cdn/`);
  out = out.replaceAll(CDN_PROTO, `https://${originHost}/cdn/`);

  // Root-relative paths (/cart, /products/…) must stay inside the proxy
  out = out.replace(
    /\b(href|src|action)=["'](\/(?!\/|store-embed\/)[^"']*)["']/gi,
    (_m, attr: string, path: string) => {
      if (path.startsWith("/cdn/")) {
        return `${attr}="${origin}${path}"`;
      }
      return `${attr}="${prefix}${path}"`;
    },
  );

  // Force remaining relative URLs through our embed base
  const baseTag = `<base href="${prefix}/">`;
  if (/<head[^>]*>/i.test(out)) {
    out = out.replace(/<head([^>]*)>/i, `<head$1>${baseTag}`);
  } else {
    out = `${baseTag}${out}`;
  }

  // Shopify section DOM ids look like shopify-section-template--123__flytek_faq
  // Our hashes use the stable suffix (e.g. #shopify-section-flytek_faq).
  const scrollScript = `<script data-view-store-scroll>
(function () {
  function resolveTarget(hash) {
    if (!hash || hash.length < 2) return null;
    var key = hash.charAt(0) === "#" ? hash.slice(1) : hash;
    var el = document.getElementById(key);
    if (el) return el;
    try {
      el = document.querySelector(hash.charAt(0) === "#" ? hash : "#" + key);
      if (el) return el;
    } catch (e) {}
    var short = key.replace(/^shopify-section-/, "");
    el = document.querySelector('[id$="__' + short + '"]')
      || document.querySelector('[id*="__' + short + '"]')
      || document.querySelector('[id*="' + short + '"]');
    return el;
  }
  function go() {
    var el = resolveTarget(location.hash);
    if (el) el.scrollIntoView({ block: "start", behavior: "smooth" });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", go);
  } else {
    go();
  }
  window.addEventListener("load", function () {
    setTimeout(go, 80);
    setTimeout(go, 400);
    setTimeout(go, 1200);
  });
})();
</script>`;

  if (/<\/body>/i.test(out)) {
    out = out.replace(/<\/body>/i, `${scrollScript}</body>`);
  } else {
    out = `${out}${scrollScript}`;
  }

  return out;
}

function buildTargetUrl(
  storeId: string,
  pathParts: string[] | undefined,
  search: string,
): URL {
  const origin = LIVE_STORES[storeId as keyof typeof LIVE_STORES].origin;
  const path =
    pathParts && pathParts.length > 0 ? `/${pathParts.join("/")}` : "/";
  const url = new URL(path, origin);
  const incoming = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  incoming.forEach((value, key) => {
    url.searchParams.set(key, value);
  });
  return url;
}

async function proxy(req: NextRequest, store: string, pathParts?: string[]) {
  if (!isViewStoreId(store)) {
    return NextResponse.json({ error: "Unknown store" }, { status: 404 });
  }

  const target = buildTargetUrl(store, pathParts, req.nextUrl.search);
  const headers = new Headers();
  const accept = req.headers.get("accept");
  const ua = req.headers.get("user-agent");
  if (accept) headers.set("accept", accept);
  if (ua) headers.set("user-agent", ua);
  headers.set("accept-encoding", "identity");

  let upstream: Response;
  try {
    upstream = await fetch(target.toString(), {
      method: "GET",
      headers,
      redirect: "manual",
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      { error: "Store fetch failed" },
      { status: 502 },
    );
  }

  // Keep redirects inside the embed proxy
  if (upstream.status >= 300 && upstream.status < 400) {
    const loc = upstream.headers.get("location");
    if (loc) {
      try {
        const abs = new URL(loc, target);
        const origin = LIVE_STORES[store].origin;
        if (abs.origin === new URL(origin).origin) {
          const nextPath = `${proxyPrefix(store)}${abs.pathname}${abs.search}${abs.hash}`;
          return NextResponse.redirect(new URL(nextPath, req.url), upstream.status);
        }
      } catch {
        /* fall through */
      }
      return NextResponse.redirect(loc, upstream.status);
    }
  }

  const contentType = upstream.headers.get("content-type") || "application/octet-stream";
  const outHeaders = new Headers();
  upstream.headers.forEach((value, key) => {
    if (!HOP_BY_HOP.has(key.toLowerCase())) {
      outHeaders.set(key, value);
    }
  });
  // Allow embedding only inside our app
  outHeaders.set("content-security-policy", "frame-ancestors 'self'");
  outHeaders.set("x-frame-options", "SAMEORIGIN");
  outHeaders.set("cache-control", "no-store");

  if (contentType.includes("text/html")) {
    const html = rewriteHtml(await upstream.text(), store, LIVE_STORES[store].origin);
    outHeaders.set("content-type", "text/html; charset=utf-8");
    return new NextResponse(html, {
      status: upstream.status,
      headers: outHeaders,
    });
  }

  const buf = await upstream.arrayBuffer();
  outHeaders.set("content-type", contentType);
  return new NextResponse(buf, {
    status: upstream.status,
    headers: outHeaders,
  });
}

type RouteCtx = { params: Promise<{ store: string; path?: string[] }> };

export async function GET(req: NextRequest, ctx: RouteCtx) {
  await connection();
  const { store, path } = await ctx.params;
  return proxy(req, store, path);
}

export async function HEAD(req: NextRequest, ctx: RouteCtx) {
  const res = await GET(req, ctx);
  return new NextResponse(null, { status: res.status, headers: res.headers });
}
