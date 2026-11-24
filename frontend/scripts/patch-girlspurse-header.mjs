import fs from "fs";
import path from "path";

const dir = path.resolve("public/view-templates/girlspurse");
const header = fs.readFileSync(path.join(dir, "_header.html"), "utf8").trim();
const pages = ["index.html", "shop.html", "new-arrivals.html", "best-sellers.html", "product.html", "cart.html"];
const re = /\s*<header class="vs-header vl-header[^"]*">[\s\S]*?<\/header>/;

for (const p of pages) {
  const f = path.join(dir, p);
  let html = fs.readFileSync(f, "utf8");
  if (!re.test(html)) {
    console.error("no match", p);
    continue;
  }
  html = html.replace(re, "\n" + header + "\n");
  fs.writeFileSync(f, html);
  console.log("updated", p);
}