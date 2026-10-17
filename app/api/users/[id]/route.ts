import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const currentUser = await getCurrentUser();

    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json(
        { error: "Từ chối truy cập: Chỉ Admin mới có quyền cập nhật người dùng" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { name, email, role, status, password } = body;

    const existingRes = await db.execute({
      sql: "SELECT id, username FROM users WHERE id = ? LIMIT 1",
      args: [id],
    });

    if (existingRes.rows.length === 0) {
      return NextResponse.json({ error: "Không tìm thấy người dùng" }, { status: 404 });
    }

    // Prepare update fields
    if (password && password.trim().length >= 6) {
      const hash = await bcrypt.hash(password.trim(), 10);
      await db.execute({
        sql: `
          UPDATE users 
          SET name = COALESCE(?, name),
              email = COALESCE(?, email),
              role = COALESCE(?, role),
              status = COALESCE(?, status),
              password_hash = ?,
              updated_at = datetime('now')
          WHERE id = ?
        `,
        args: [name || null, email || null, role || null, status || null, hash, id],
      });
    } else {
      await db.execute({
        sql: `
          UPDATE users 
          SET name = COALESCE(?, name),
              email = COALESCE(?, email),
              role = COALESCE(?, role),
              status = COALESCE(?, status),
              updated_at = datetime('now')
          WHERE id = ?
        `,
        args: [name || null, email || null, role || null, status || null, id],
      });
    }

    return NextResponse.json({ success: true, message: "Cập nhật thành công" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const currentUser = await getCurrentUser();

    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json(
        { error: "Từ chối truy cập: Chỉ Admin mới có quyền xóa người dùng" },
        { status: 403 }
      );
    }

    if (currentUser.id === id) {
      return NextResponse.json(
        { error: "Không thể tự xóa tài khoản của chính mình" },
        { status: 400 }
      );
    }

    await db.execute({
      sql: "DELETE FROM users WHERE id = ?",
      args: [id],
    });

    return NextResponse.json({ success: true, message: "Đã xóa người dùng" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
