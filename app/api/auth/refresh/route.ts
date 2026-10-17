import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  rotateRefreshToken,
  setAuthCookies,
  clearAuthCookies,
  REFRESH_TOKEN_COOKIE,
} from "@/lib/auth";

export async function POST(req: Request) {
  try {
    let refreshToken: string | undefined;

    // 1. Try reading from request body
    try {
      const body = await req.json();
      if (body && body.refreshToken) {
        refreshToken = body.refreshToken;
      }
    } catch {
      // Body might be empty, check cookie
    }

    // 2. Try reading from cookie
    if (!refreshToken) {
      const cookieStore = await cookies();
      refreshToken = cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;
    }

    if (!refreshToken) {
      return NextResponse.json(
        { error: "Không tìm thấy refresh token" },
        { status: 401 }
      );
    }

    // Rotate refresh token
    const result = await rotateRefreshToken(refreshToken);

    const response = NextResponse.json({
      success: true,
      user: result.user,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      expiresIn: result.expiresIn,
    });

    setAuthCookies(response, result.accessToken, result.refreshToken);

    return response;
  } catch (error: any) {
    console.error("Token refresh failed:", error.message);
    const response = NextResponse.json(
      { error: error.message || "Phiên đăng nhập đã hết hạn" },
      { status: 401 }
    );
    clearAuthCookies(response);
    return response;
  }
}
