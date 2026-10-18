import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser, generateTokens, setAuthCookies } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function GET() {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
    }

    const res = await db.execute({
      sql: `
        SELECT 
          u.id, u.username, u.name, u.email, u.role, u.avatar, u.status, u.bio, u.phone, u.created_at,
          COUNT(t.id) as total_tasks,
          SUM(CASE WHEN t.status != 'done' THEN 1 ELSE 0 END) as active_tasks,
          SUM(CASE WHEN t.status = 'done' THEN 1 ELSE 0 END) as completed_tasks
        FROM users u
        LEFT JOIN tasks t ON u.id = t.assignee_id
        WHERE u.id = ?
        GROUP BY u.id
        LIMIT 1
      `,
      args: [currentUser.id],
    });

    if (res.rows.length === 0) {
      return NextResponse.json({ error: "Không tìm thấy thông tin người dùng" }, { status: 404 });
    }

    const r = res.rows[0];
    const profile = {
      id: String(r.id),
      username: String(r.username),
      name: String(r.name),
      email: r.email ? String(r.email) : null,
      role: String(r.role),
      avatar: r.avatar ? String(r.avatar) : null,
      status: String(r.status),
      bio: r.bio ? String(r.bio) : "",
      phone: r.phone ? String(r.phone) : "",
      created_at: String(r.created_at),
      total_tasks: Number(r.total_tasks || 0),
      active_tasks: Number(r.active_tasks || 0),
      completed_tasks: Number(r.completed_tasks || 0),
    };

    return NextResponse.json({ profile });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
    }

    const body = await req.json();
    const { name, email, avatar, bio, phone, currentPassword, newPassword } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ error: "Họ và tên không được để trống" }, { status: 400 });
    }

    // If changing password, verify current password
    if (newPassword && newPassword.trim()) {
      if (!currentPassword) {
        return NextResponse.json({ error: "Vui lòng nhập mật khẩu hiện tại để đổi mật khẩu mới" }, { status: 400 });
      }
      if (newPassword.trim().length < 6) {
        return NextResponse.json({ error: "Mật khẩu mới phải có ít nhất 6 ký tự" }, { status: 400 });
      }

      const userRes = await db.execute({
        sql: "SELECT password_hash FROM users WHERE id = ? LIMIT 1",
        args: [currentUser.id],
      });

      const currentHash = String(userRes.rows[0]?.password_hash || "");
      const isMatch = await bcrypt.compare(currentPassword, currentHash);
      if (!isMatch) {
        return NextResponse.json({ error: "Mật khẩu hiện tại không đúng" }, { status: 400 });
      }

      const newHash = await bcrypt.hash(newPassword.trim(), 10);
      await db.execute({
        sql: `
          UPDATE users 
          SET name = ?, email = ?, avatar = ?, bio = ?, phone = ?, password_hash = ?, updated_at = datetime('now')
          WHERE id = ?
        `,
        args: [
          name.trim(),
          email ? email.trim() : null,
          avatar || currentUser.avatar,
          bio || null,
          phone || null,
          newHash,
          currentUser.id,
        ],
      });
    } else {
      await db.execute({
        sql: `
          UPDATE users 
          SET name = ?, email = ?, avatar = ?, bio = ?, phone = ?, updated_at = datetime('now')
          WHERE id = ?
        `,
        args: [
          name.trim(),
          email ? email.trim() : null,
          avatar || currentUser.avatar,
          bio || null,
          phone || null,
          currentUser.id,
        ],
      });
    }

    const updatedUser = {
      id: currentUser.id,
      username: currentUser.username,
      name: name.trim(),
      email: email ? email.trim() : null,
      role: currentUser.role,
      avatar: avatar || currentUser.avatar,
    };

    const { accessToken, refreshToken } = await generateTokens(updatedUser);

    // Tokens are strictly stored in HTTP-only cookies, NEVER sent in client JSON body
    const response = NextResponse.json({
      success: true,
      message: "Cập nhật hồ sơ cá nhân thành công!",
      user: updatedUser,
    });

    setAuthCookies(response, accessToken, refreshToken);

    return response;
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
