import { biography, shortBiography, mediaUpdatedAt } from "@/lib/media";
import { profile } from "@/lib/profile";

export function GET() {
  const text = [
    profile.name,
    "Biography",
    "",
    "SHORT BIOGRAPHY",
    shortBiography,
    "",
    "BIOGRAPHY",
    biography,
    "",
    `Website: ${profile.url}`,
    `Media kit: ${profile.url}/media`,
    `Updated: ${mediaUpdatedAt}`,
    "",
  ].join("\n");
  return new Response(text, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": 'attachment; filename="mina-mankarious-bio.txt"',
      "X-Robots-Tag": "noindex",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
