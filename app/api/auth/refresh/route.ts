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
    // Read refresh token strictly from secure HTTP-only cookie
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;

    if (!refreshToken) {
      return NextResponse.json(
        { error: "Không tìm thấy phiên làm việc hợp lệ. Vui lòng đăng nhập lại." },
        { status: 401 }
      );
    }

    // Rotate refresh token
    const result = await rotateRefreshToken(refreshToken);

    // Tokens are strictly stored in HTTP-only cookies, NEVER sent in client JSON body
    const response = NextResponse.json({
      success: true,
      user: result.user,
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
