import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function GET() {
  try {
    const usersResult = await db.execute(`
      SELECT 
        u.id, 
        u.username, 
        u.name, 
        u.email, 
        u.role, 
        u.avatar, 
        u.status, 
        u.created_at,
        COUNT(t.id) as total_tasks,
        SUM(CASE WHEN t.status != 'done' THEN 1 ELSE 0 END) as active_tasks
      FROM users u
      LEFT JOIN tasks t ON u.id = t.assignee_id
      GROUP BY u.id
      ORDER BY 
        CASE u.role 
          WHEN 'admin' THEN 1 
          WHEN 'manager' THEN 2 
          ELSE 3 
        END, 
        u.created_at DESC
    `);

    const users = usersResult.rows.map((r) => ({
      id: String(r.id),
      username: String(r.username),
      name: String(r.name),
      email: r.email ? String(r.email) : null,
      role: String(r.role),
      avatar: r.avatar ? String(r.avatar) : null,
      status: String(r.status),
      created_at: String(r.created_at),
      total_tasks: Number(r.total_tasks || 0),
      active_tasks: Number(r.active_tasks || 0),
    }));

    return NextResponse.json({ users });
  } catch (error: any) {
    console.error("Error fetching users:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const currentUser = await getCurrentUser();

    // Check admin permission
    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json(
        { error: "Từ chối truy cập: Chỉ tài khoản Quản trị viên (Admin) mới có quyền tạo tài khoản người dùng cấp thấp hơn!" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { username, password, name, email, role, avatar } = body;

    if (!username || !password || !name) {
      return NextResponse.json(
        { error: "Vui lòng điền đầy đủ tên đăng nhập, mật khẩu và họ tên" },
        { status: 400 }
      );
    }

    if (username.length < 3) {
      return NextResponse.json(
        { error: "Tên đăng nhập phải có ít nhất 3 ký tự" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Mật khẩu phải có ít nhất 6 ký tự" },
        { status: 400 }
      );
    }

    // Check duplicate username
    const check = await db.execute({
      sql: "SELECT id FROM users WHERE username = ? LIMIT 1",
      args: [username.trim().toLowerCase()],
    });

    if (check.rows.length > 0) {
      return NextResponse.json(
        { error: `Tên đăng nhập "${username}" đã tồn tại trên hệ thống!` },
        { status: 409 }
      );
    }

    const validRoles = ["admin", "manager", "member"];
    const userRole = validRoles.includes(role) ? role : "member";

    const id = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const passwordHash = await bcrypt.hash(password, 10);
    const userAvatar = avatar?.trim() || `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`;

    await db.execute({
      sql: `
        INSERT INTO users (id, username, password_hash, name, email, role, avatar, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'active')
      `,
      args: [
        id,
        username.trim().toLowerCase(),
        passwordHash,
        name.trim(),
        email ? email.trim() : null,
        userRole,
        userAvatar,
      ],
    });

    return NextResponse.json({
      success: true,
      user: {
        id,
        username: username.trim().toLowerCase(),
        name: name.trim(),
        email: email ? email.trim() : null,
        role: userRole,
        avatar: userAvatar,
        status: "active",
      },
    });
  } catch (error: any) {
    console.error("Error creating user:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
