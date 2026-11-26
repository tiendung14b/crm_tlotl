import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const textEncoder = new TextEncoder();
const getAccessSecret = () => {
  const secret =
    process.env.JWT_ACCESS_SECRET ||
    (process.env.NEXTAUTH_SECRET ? `${process.env.NEXTAUTH_SECRET}_access` : null) ||
    "default_jwt_access_fallback_secret_for_development_only";
  return textEncoder.encode(secret);
};

const getRefreshSecret = () => {
  const secret =
    process.env.JWT_REFRESH_SECRET ||
    (process.env.NEXTAUTH_SECRET ? `${process.env.NEXTAUTH_SECRET}_refresh` : null) ||
    "default_jwt_refresh_fallback_secret_for_development_only";
  return textEncoder.encode(secret);
};

// Public paths that do not require authentication
const PUBLIC_PATHS = [
  "/login",
  "/survey",
  "/api/survey",
  "/api/auth/login",
  "/api/auth/refresh",
  "/api/auth/logout",
  "/api/locations",
  "/api/recommender",
];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Skip static assets, images, next internal files
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon.ico") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  const accessToken = request.cookies.get("komoberi_access_token")?.value;
  const refreshToken = request.cookies.get("komoberi_refresh_token")?.value;

  // Helper to check token validity
  let isAuthenticated = false;

  if (accessToken) {
    try {
      await jwtVerify(accessToken, getAccessSecret());
      isAuthenticated = true;
    } catch {
      // Access token expired, check if refresh token exists and is valid
      if (refreshToken) {
        try {
          await jwtVerify(refreshToken, getRefreshSecret());
          isAuthenticated = true;
        } catch {
          isAuthenticated = false;
        }
      }
    }
  } else if (refreshToken) {
    try {
      await jwtVerify(refreshToken, getRefreshSecret());
      isAuthenticated = true;
    } catch {
      isAuthenticated = false;
    }
  }

  // 2. If path is a public login page
  if (pathname === "/login") {
    // If already authenticated, redirect to tasks
    if (isAuthenticated) {
      return NextResponse.redirect(new URL("/tasks", request.url));
    }
    return NextResponse.next();
  }

  // 3. If path is public auth api
  if (PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  // 4. If path is an API route and user is NOT authenticated -> 401 Unauthorized
  if (pathname.startsWith("/api/")) {
    if (!isAuthenticated) {
      return NextResponse.json(
        { error: "Phiên làm việc không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập lại." },
        { status: 401 }
      );
    }
    return NextResponse.next();
  }

  // 5. If path is a protected page and user is NOT authenticated -> Redirect to /login
  if (!isAuthenticated) {
    const loginUrl = new URL("/login", request.url);
    if (pathname !== "/") {
      loginUrl.searchParams.set("from", pathname);
    }
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
