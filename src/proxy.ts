import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const SESSION_COOKIE_NAME = "tr_admin_session";

function getEdgeSecret(): Uint8Array {
  const secret =
    process.env.SESSION_SECRET ||
    "dev-insecure-session-secret-change-in-production-32chars";
  return new TextEncoder().encode(secret);
}

async function hasValidAdminCookie(request: NextRequest): Promise<boolean> {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, getEdgeSecret(), {
      algorithms: ["HS256"],
    });
    return payload.role === "admin" && typeof payload.sub === "string";
  } catch {
    return false;
  }
}

/**
 * Next.js 16 Edge network proxy (replaces legacy middleware.ts).
 * 1. Routes requests for `touchpadpilot.tryandrate.com` (and `touchpadpilot.localhost`)
 *    to `/touchpad-pilot/*` as a standalone product microsite.
 * 2. Provides a fast first-pass auth check for /admin and /api/admin routes and adds
 *    X-Robots-Tag: noindex so search engines never index the CMS.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hostHeader =
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    "";
  const hostname = hostHeader.split(":")[0].toLowerCase();

  // Subdomain routing for touchpadpilot.tryandrate.com -> /touchpadpilot
  if (hostname.startsWith("touchpadpilot.")) {
    if (!pathname.startsWith("/touchpadpilot") && !pathname.startsWith("/api")) {
      const targetUrl = request.nextUrl.clone();
      targetUrl.pathname =
        pathname === "/" ? "/touchpadpilot" : `/touchpadpilot${pathname}`;
      return NextResponse.rewrite(targetUrl);
    }
    return NextResponse.next();
  }

  // Keep /touchpadpilot/ resolving cleanly with HTTP 200 (handled natively via skipTrailingSlashRedirect)
  if (pathname === "/touchpadpilot/") {
    return NextResponse.next();
  }

  // Normalize trailing slashes for other routes since skipTrailingSlashRedirect is enabled
  if (pathname.length > 1 && pathname.endsWith("/")) {
    const targetUrl = request.nextUrl.clone();
    targetUrl.pathname = pathname.slice(0, -1);
    return NextResponse.redirect(targetUrl, 308);
  }

  // Redirect legacy /touchpad-pilot paths cleanly to /touchpadpilot
  if (pathname === "/touchpad-pilot" || pathname.startsWith("/touchpad-pilot/")) {
    const targetUrl = request.nextUrl.clone();
    const mapped = pathname
      .replace(/^\/touchpad-pilot/, "/touchpadpilot")
      .replace(/\/privacy-policy$/, "/privacy");
    targetUrl.pathname = mapped;
    return NextResponse.redirect(targetUrl, 308);
  }

  // Let anyone reach the login page and login/logout endpoints.
  if (
    pathname === "/admin/login" ||
    pathname === "/api/admin/login" ||
    pathname === "/api/admin/logout"
  ) {
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }

  // Block unauthenticated requests to any other /admin or /api/admin path.
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    const valid = await hasValidAdminCookie(request);
    if (!valid) {
      if (pathname.startsWith("/api/admin")) {
        return NextResponse.json(
          { error: "Unauthorized" },
          { status: 401, headers: { "X-Robots-Tag": "noindex, nofollow" } }
        );
      }
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }

    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|icon\\.svg|media|downloads).*)",
  ],
};
