import { profile } from "@/lib/profile";

// Retire the text-based sharing card at its existing URL so crawlers can
// replace cached copies with the same portrait used by the public profile.
export function GET() {
  return new Response(null, {
    status: 308,
    headers: {
      Location: profile.portrait,
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
