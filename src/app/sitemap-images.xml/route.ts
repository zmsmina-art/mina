import { getAllArticlesSorted } from "@/data/articles";
import { escapeXml } from "@/lib/xml";
const base = "https://minamankarious.com";

function entry(path: string, images: string[]) {
  return `<url><loc>${escapeXml(base + path)}</loc>${[...new Set(images)].map((image) => `<image:image><image:loc>${escapeXml(base + image)}</image:loc></image:image>`).join("")}</url>`;
}

export async function GET() {
  const portrait = "/headshot.webp";
  const product = "/projects/vantage-preview.png";
  const entries = [
    entry("/", [portrait, product]),
    entry("/about", [portrait, "/mina-networking-event.webp"]),
    entry("/media", [portrait]),
    entry("/newsletter", [portrait]),
    entry("/work", [product, "/olunix.svg"]),
    ...getAllArticlesSorted().map((article) =>
      entry(`/articles/${article.slug}`, [
        portrait,
        // Include local images actually rendered in the article body.
        ...Array.from(
          article.content.matchAll(/!\[[^\]]*\]\((\/[^\s)]+)\)/g),
          (match) => match[1],
        ),
      ]),
    ),
  ];
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${entries.join("\n")}</urlset>`,
    {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, max-age=0, s-maxage=86400",
      },
    },
  );
}
