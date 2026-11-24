import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  consumeAuthNext,
  googleAuthorizeUrl,
  parseGoogleCallbackQuery,
  rememberAuthNext,
  safeInternalPath,
  searchWithoutAuthTokens,
} from "../src/lib/googleContinue.ts";

function memoryStore() {
  const data = new Map();
  return {
    getItem(key) {
      return data.has(key) ? data.get(key) : null;
    },
    setItem(key, value) {
      data.set(key, value);
    },
    removeItem(key) {
      data.delete(key);
    },
  };
}

describe("googleAuthorizeUrl", () => {
  it("points at the API Google start route", () => {
    assert.equal(googleAuthorizeUrl("http://localhost:8000"), "http://localhost:8000/auth/google");
  });

  it("drops a trailing slash on the API base", () => {
    assert.equal(googleAuthorizeUrl("http://localhost:8000/"), "http://localhost:8000/auth/google");
  });
});

describe("parseGoogleCallbackQuery", () => {
  it("reads both tokens and an internal next path", () => {
    const parsed = parseGoogleCallbackQuery(
      "?access_token=access-1&refresh_token=refresh-1&next=%2Fscanner",
    );
    assert.deepEqual(parsed, {
      accessToken: "access-1",
      refreshToken: "refresh-1",
      nextPath: "/scanner",
    });
  });

  it("treats missing tokens as an incomplete handoff", () => {
    const parsed = parseGoogleCallbackQuery("?next=/dashboard");
    assert.equal(parsed.accessToken, null);
    assert.equal(parsed.refreshToken, null);
    assert.equal(parsed.nextPath, "/dashboard");
  });

  it("ignores blank tokens", () => {
    const parsed = parseGoogleCallbackQuery("?access_token=%20&refresh_token=");
    assert.equal(parsed.accessToken, null);
    assert.equal(parsed.refreshToken, null);
  });
});

describe("safeInternalPath", () => {
  it("keeps same-app paths", () => {
    assert.equal(safeInternalPath("/dashboard"), "/dashboard");
    assert.equal(safeInternalPath("/audits/abc?tab=1"), "/audits/abc?tab=1");
  });

  it("drops open redirects", () => {
    assert.equal(safeInternalPath("https://evil.test"), null);
    assert.equal(safeInternalPath("//evil.test"), null);
    assert.equal(safeInternalPath("/\\evil.test"), null);
    assert.equal(safeInternalPath("javascript:alert(1)"), null);
    assert.equal(safeInternalPath(null), null);
  });
});

describe("searchWithoutAuthTokens", () => {
  it("removes access and refresh tokens and keeps next", () => {
    assert.equal(
      searchWithoutAuthTokens("?access_token=a&refresh_token=b&next=%2Fdashboard"),
      "?next=%2Fdashboard",
    );
  });

  it("returns an empty search when only tokens were present", () => {
    assert.equal(searchWithoutAuthTokens("?access_token=a&refresh_token=b"), "");
  });
});

describe("auth next memory", () => {
  it("stores an internal next path and reads it once", () => {
    const store = memoryStore();
    rememberAuthNext(store, "/scanner?id=1");
    assert.equal(consumeAuthNext(store), "/scanner?id=1");
    assert.equal(consumeAuthNext(store), null);
  });

  it("does not store an external next path", () => {
    const store = memoryStore();
    rememberAuthNext(store, "https://evil.test/phish");
    assert.equal(consumeAuthNext(store), null);
  });
});
