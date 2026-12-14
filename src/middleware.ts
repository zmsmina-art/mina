import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getAllPersonaSlugs } from "@/data/positioning-grader-personas";

const ADMIN_PREFIX = "/admin";
const AUTH_REALM = "Admin";
const PERSONA_PREFIX = "/positioning-grader/";
const personaSlugs = new Set(getAllPersonaSlugs());

function missingPersona(request: NextRequest) {
  const notFoundUrl = request.nextUrl.clone();
  notFoundUrl.pathname = "/404";
  notFoundUrl.search = "";
  return NextResponse.rewrite(notFoundUrl, {
    status: 404,
    headers: { "X-Robots-Tag": "noindex" },
  });
}

/** Constant-time string comparison to prevent timing attacks. */
function safeEqual(a: string, b: string): boolean {
  // Pad to same length to avoid leaking length via timing
  const maxLen = Math.max(a.length, b.length);
  const paddedA = a.padEnd(maxLen, '\0');
  const paddedB = b.padEnd(maxLen, '\0');
  let result = a.length ^ b.length; // mismatch if lengths differ
  for (let i = 0; i < maxLen; i++) {
    result |= paddedA.charCodeAt(i) ^ paddedB.charCodeAt(i);
  }
  return result === 0;
}

function unauthorized() {
  return new NextResponse("Authentication required", {
    status: 401,
    headers: {
      "WWW-Authenticate": `Basic realm="${AUTH_REALM}", charset="UTF-8"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow, noarchive",
    },
  });
}

function invalidConfiguration() {
  return new NextResponse("Private route is not configured.", {
    status: 503,
    headers: {
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow, noarchive",
    },
  });
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // These pages read search parameters for shared results, so their streamed
  // notFound() response can be too late to change HTTP 200 to HTTP 404.
  if (pathname.startsWith(PERSONA_PREFIX)) {
    let slug: string;
    try {
      slug = decodeURIComponent(pathname.slice(PERSONA_PREFIX.length)).replace(/\/$/, "");
    } catch {
      return missingPersona(request);
    }
    if (!personaSlugs.has(slug)) return missingPersona(request);
    return NextResponse.next();
  }

  if (!pathname.startsWith(ADMIN_PREFIX)) {
    return NextResponse.next();
  }

  const expectedUsername = process.env.ADMIN_USERNAME ?? "mina";
  const expectedPassword = process.env.ADMIN_PASSWORD;

  if (!expectedPassword) {
    return invalidConfiguration();
  }

  const authorization = request.headers.get("authorization");
  if (!authorization || !authorization.startsWith("Basic ")) {
    return unauthorized();
  }

  const encodedCredentials = authorization.slice(6).trim();
  let decodedCredentials = "";

  try {
    decodedCredentials = atob(encodedCredentials);
  } catch {
    return unauthorized();
  }

  const separator = decodedCredentials.indexOf(":");
  const username = separator === -1 ? decodedCredentials : decodedCredentials.slice(0, separator);
  const password = separator === -1 ? "" : decodedCredentials.slice(separator + 1);

  if (!safeEqual(username, expectedUsername) || !safeEqual(password, expectedPassword)) {
    return unauthorized();
  }

  const response = NextResponse.next();
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/positioning-grader/:persona+"],
};
