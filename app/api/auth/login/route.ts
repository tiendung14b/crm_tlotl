import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";
import { generateTokens, setAuthCookies, SessionUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { username, password } = await req.json();

    if (!username || !password) {
      return NextResponse.json(
        { error: "Vui lòng nhập tên đăng nhập và mật khẩu" },
        { status: 400 }
      );
    }

    const res = await db.execute({
      sql: "SELECT id, username, password_hash, name, email, role, avatar, status FROM users WHERE username = ? LIMIT 1",
      args: [username.trim()],
    });

    if (res.rows.length === 0) {
      return NextResponse.json(
        { error: "Tên đăng nhập hoặc mật khẩu không chính xác" },
        { status: 401 }
      );
    }

    const user = res.rows[0];

    if (user.status === "inactive") {
      return NextResponse.json(
        { error: "Tài khoản này đã bị vô hiệu hóa, vui lòng liên hệ Admin" },
        { status: 403 }
      );
    }

    const isMatch = await bcrypt.compare(password, String(user.password_hash));
    if (!isMatch) {
      return NextResponse.json(
        { error: "Tên đăng nhập hoặc mật khẩu không chính xác" },
        { status: 401 }
      );
    }

    const sessionUser: SessionUser = {
      id: String(user.id),
      username: String(user.username),
      name: String(user.name),
      email: user.email ? String(user.email) : null,
      role: (user.role as any) || "member",
      avatar: user.avatar ? String(user.avatar) : null,
    };

    // Generate dual JWT tokens (Access Token 15m & Refresh Token 7d)
    const { accessToken, refreshToken } = await generateTokens(sessionUser);

    // Tokens are strictly stored in HTTP-only cookies, NEVER sent in client JSON body
    const response = NextResponse.json({
      success: true,
      user: sessionUser,
    });

    // Set secure HTTP-only cookies
    setAuthCookies(response, accessToken, refreshToken);

    return response;
  } catch (error: any) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Đã xảy ra lỗi máy chủ khi đăng nhập" },
      { status: 500 }
    );
  }
}
