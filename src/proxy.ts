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
 * Gives a fast first-pass auth check for /admin and /api/admin routes and adds
 * X-Robots-Tag: noindex so search engines never index the CMS.
 *
 * Important: Every admin route handler still calls requireAdminSession() on the
 * server—never rely on this proxy layer alone for authorization.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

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
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
