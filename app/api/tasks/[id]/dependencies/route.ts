import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const depsRes = await db.execute({
      sql: `
        SELECT d.id as dependency_id, b.id, b.key, b.title, b.status, b.priority, b.type,
               u.name as assignee_name, u.avatar as assignee_avatar
        FROM task_dependencies d
        JOIN tasks b ON d.depends_on_task_id = b.id
        LEFT JOIN users u ON b.assignee_id = u.id
        WHERE d.task_id = ?
        ORDER BY b.created_at ASC
      `,
      args: [id],
    });

    const blockedBy = depsRes.rows.map((r) => ({
      dependency_id: String(r.dependency_id),
      id: String(r.id),
      key: String(r.key),
      title: String(r.title),
      status: String(r.status),
      priority: String(r.priority),
      type: String(r.type),
      assignee_name: r.assignee_name ? String(r.assignee_name) : null,
      assignee_avatar: r.assignee_avatar ? String(r.assignee_avatar) : null,
      isCompleted: String(r.status) === "done",
    }));

    const blocksRes = await db.execute({
      sql: `
        SELECT d.id as dependency_id, a.id, a.key, a.title, a.status, a.priority, a.type,
               u.name as assignee_name, u.avatar as assignee_avatar
        FROM task_dependencies d
        JOIN tasks a ON d.task_id = a.id
        LEFT JOIN users u ON a.assignee_id = u.id
        WHERE d.depends_on_task_id = ?
        ORDER BY a.created_at ASC
      `,
      args: [id],
    });

    const blocks = blocksRes.rows.map((r) => ({
      dependency_id: String(r.dependency_id),
      id: String(r.id),
      key: String(r.key),
      title: String(r.title),
      status: String(r.status),
      priority: String(r.priority),
      type: String(r.type),
      assignee_name: r.assignee_name ? String(r.assignee_name) : null,
      assignee_avatar: r.assignee_avatar ? String(r.assignee_avatar) : null,
    }));

    return NextResponse.json({
      blockedBy,
      blocks,
      isBlocked: blockedBy.some((b) => !b.isCompleted),
      blockingTasks: blockedBy.filter((b) => !b.isCompleted),
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
    }

    const { id } = await params;
    const { dependsOnTaskId } = await req.json();

    if (!dependsOnTaskId) {
      return NextResponse.json(
        { error: "Vui lòng chọn công việc tiên quyết" },
        { status: 400 }
      );
    }

    if (dependsOnTaskId === id) {
      return NextResponse.json(
        { error: "Công việc không thể tự phụ thuộc vào chính nó" },
        { status: 400 }
      );
    }

    // Verify both tasks exist
    const checkTasks = await db.execute({
      sql: "SELECT id, key, title FROM tasks WHERE id IN (?, ?)",
      args: [id, dependsOnTaskId],
    });

    if (checkTasks.rows.length < 2) {
      return NextResponse.json(
        { error: "Không tìm thấy công việc tương ứng" },
        { status: 404 }
      );
    }

    // Check circular dependency: if dependsOnTaskId already depends on id
    const circularCheck = await db.execute({
      sql: "SELECT id FROM task_dependencies WHERE task_id = ? AND depends_on_task_id = ?",
      args: [dependsOnTaskId, id],
    });

    if (circularCheck.rows.length > 0) {
      return NextResponse.json(
        { error: "Không thể tạo liên kết vòng lặp (công việc này đã là tiên quyết của công việc kia)" },
        { status: 400 }
      );
    }

    const depId = `dep_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

    await db.execute({
      sql: `
        INSERT OR IGNORE INTO task_dependencies (id, task_id, depends_on_task_id)
        VALUES (?, ?, ?)
      `,
      args: [depId, id, dependsOnTaskId],
    });

    return NextResponse.json({ success: true, message: "Đã thêm công việc tiên quyết" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
    }

    const { id } = await params;
    const { searchParams } = new URL(req.url);
    const dependsOnTaskId = searchParams.get("dependsOnTaskId");
    const dependencyId = searchParams.get("dependencyId");

    if (dependencyId) {
      await db.execute({
        sql: "DELETE FROM task_dependencies WHERE id = ?",
        args: [dependencyId],
      });
    } else if (dependsOnTaskId) {
      await db.execute({
        sql: "DELETE FROM task_dependencies WHERE task_id = ? AND depends_on_task_id = ?",
        args: [id, dependsOnTaskId],
      });
    } else {
      return NextResponse.json(
        { error: "Thiếu thông tin công việc cần xóa liên kết" },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, message: "Đã xóa liên kết công việc" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
