import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  clearAuthCookies,
  revokeRefreshToken,
  REFRESH_TOKEN_COOKIE,
} from "@/lib/auth";

export async function POST(req: Request) {
  try {
    let refreshToken: string | undefined;

    try {
      const body = await req.json();
      if (body && body.refreshToken) {
        refreshToken = body.refreshToken;
      }
    } catch {
      // Body may be empty
    }

    if (!refreshToken) {
      const cookieStore = await cookies();
      refreshToken = cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;
    }

    if (refreshToken) {
      await revokeRefreshToken(refreshToken);
    }

    const response = NextResponse.json({
      success: true,
      message: "Đăng xuất thành công",
    });

    clearAuthCookies(response);
    return response;
  } catch (error: any) {
    const response = NextResponse.json({ success: true });
    clearAuthCookies(response);
    return response;
  }
}
