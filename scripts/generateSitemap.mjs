// Tạo public/sitemap.xml từ danh sách sản phẩm mẫu.
// Dùng: SITE_URL=https://ten-mien-cua-ban node scripts/generateSitemap.mjs
import { writeFileSync, readFileSync } from "node:fs";
import { PRODUCTS } from "../src/data/products.js";

const site = (process.env.SITE_URL || "https://YOUR-DOMAIN").replace(/\/$/, "");
const pages = ["/", "/san-pham", "/so-sanh", "/danh-muc", "/gioi-thieu", "/lien-he"];
const urls = [...pages, ...PRODUCTS.map((p) => `/san-pham/${p.id}`)];
const today = new Date().toISOString().slice(0, 10);
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${site}${u}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`;
writeFileSync(new URL("../public/sitemap.xml", import.meta.url), xml);
const robots = new URL("../public/robots.txt", import.meta.url);
writeFileSync(robots, readFileSync(robots, "utf8").replace(/Sitemap: .*/, `Sitemap: ${site}/sitemap.xml`));
console.log(`Đã tạo sitemap với ${urls.length} URL cho ${site}`);
