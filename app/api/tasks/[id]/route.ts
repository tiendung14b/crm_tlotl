import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ensureSalesTables } from "@/lib/db/schema";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await ensureSalesTables();
    const { id } = await params;
    const res = await db.execute({
      sql: `
        SELECT 
          t.*,
          u.name as assignee_name,
          u.avatar as assignee_avatar,
          u.role as assignee_role,
          r.name as reporter_name,
          r.avatar as reporter_avatar,
          c.code as customer_code,
          c.full_name as customer_name,
          c.customer_type as customer_type,
          c.company_name as company_name
        FROM tasks t
        LEFT JOIN users u ON t.assignee_id = u.id
        LEFT JOIN users r ON t.reporter_id = r.id
        LEFT JOIN customers c ON t.customer_id = c.id
        WHERE t.id = ? OR t.key = ?
        LIMIT 1
      `,
      args: [id, id],
    });

    if (res.rows.length === 0) {
      return NextResponse.json({ error: "Không tìm thấy công việc" }, { status: 404 });
    }

    const r = res.rows[0];
    let parsedImages: string[] = [];
    try {
      if (r.images) {
        parsedImages = typeof r.images === "string" ? JSON.parse(r.images) : (r.images as any);
      }
    } catch {
      parsedImages = [];
    }

    const task = {
      id: String(r.id),
      key: String(r.key),
      title: String(r.title),
      description: r.description ? String(r.description) : "",
      status: String(r.status),
      priority: String(r.priority),
      type: String(r.type),
      assignee_id: r.assignee_id ? String(r.assignee_id) : null,
      reporter_id: r.reporter_id ? String(r.reporter_id) : null,
      customer_id: r.customer_id ? String(r.customer_id) : null,
      due_date: r.due_date ? String(r.due_date) : null,
      estimated_hours: Number(r.estimated_hours || 0),
      order_index: Number(r.order_index || 0),
      images: Array.isArray(parsedImages) ? parsedImages : [],
      created_at: String(r.created_at),
      updated_at: String(r.updated_at),
      assignee_name: r.assignee_name ? String(r.assignee_name) : null,
      assignee_avatar: r.assignee_avatar ? String(r.assignee_avatar) : null,
      assignee_role: r.assignee_role ? String(r.assignee_role) : null,
      reporter_name: r.reporter_name ? String(r.reporter_name) : null,
      reporter_avatar: r.reporter_avatar ? String(r.reporter_avatar) : null,
      customer_code: r.customer_code ? String(r.customer_code) : null,
      customer_name: r.customer_name ? String(r.customer_name) : null,
      customer_type: r.customer_type ? String(r.customer_type) : null,
      company_name: r.company_name ? String(r.company_name) : null,
    };

    // Get comments
    const commentsRes = await db.execute({
      sql: `
        SELECT 
          c.id, c.task_id, c.user_id, c.content, c.image_url, c.created_at,
          u.name as user_name, u.avatar as user_avatar, u.role as user_role
        FROM task_comments c
        LEFT JOIN users u ON c.user_id = u.id
        WHERE c.task_id = ?
        ORDER BY c.created_at ASC
      `,
      args: [task.id],
    });

    const comments = commentsRes.rows.map((c) => ({
      id: String(c.id),
      task_id: String(c.task_id),
      user_id: c.user_id ? String(c.user_id) : null,
      content: String(c.content || ""),
      image_url: c.image_url ? String(c.image_url) : null,
      created_at: String(c.created_at),
      user_name: c.user_name ? String(c.user_name) : "Người dùng",
      user_avatar: c.user_avatar ? String(c.user_avatar) : null,
      user_role: c.user_role ? String(c.user_role) : null,
    }));

    // Get dependencies (tasks that this task depends on / blocked by)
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
      args: [task.id],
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

    // Tasks that THIS task blocks (tasks waiting for this task)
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
      args: [task.id],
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

    const taskWithDeps = {
      ...task,
      dependencies: blockedBy,
      blocks,
      isBlocked: blockedBy.some((b) => !b.isCompleted),
      blockingTasks: blockedBy.filter((b) => !b.isCompleted),
    };

    return NextResponse.json({ task: taskWithDeps, comments });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    // Check dependency block: user CANNOT move task to in_progress, in_review, or done if prerequisite tasks are not done
    if (body.status && body.status !== "todo") {
      const blockersRes = await db.execute({
        sql: `
          SELECT b.id, b.key, b.title, b.status
          FROM task_dependencies d
          JOIN tasks b ON d.depends_on_task_id = b.id
          WHERE d.task_id = ? AND b.status != 'done'
        `,
        args: [id],
      });

      if (blockersRes.rows.length > 0) {
        const blockingTasks = blockersRes.rows.map((r) => ({
          id: String(r.id),
          key: String(r.key),
          title: String(r.title),
          status: String(r.status),
        }));

        const statusLabels: Record<string, string> = {
          in_progress: "Đang thực hiện",
          in_review: "Đang review",
          done: "Hoàn thành",
        };
        const targetLabel = statusLabels[body.status] || body.status;
        const taskKeys = blockingTasks.map((t) => t.key).join(", ");

        return NextResponse.json(
          {
            error: `Không thể chuyển sang "${targetLabel}" vì công việc này phụ thuộc vào [${taskKeys}] chưa ở trạng thái hoàn thành.`,
            blockingTasks,
          },
          { status: 400 }
        );
      }
    }

    const allowedFields = [
      "title",
      "description",
      "status",
      "priority",
      "type",
      "assignee_id",
      "customer_id",
      "due_date",
      "estimated_hours",
      "order_index",
    ];

    const updates: string[] = [];
    const args: any[] = [];

    for (const key of allowedFields) {
      if (body[key] !== undefined) {
        updates.push(`${key} = ?`);
        args.push(body[key]);
      }
    }

    if (body.images !== undefined) {
      updates.push("images = ?");
      args.push(JSON.stringify(body.images || []));
    }

    if (updates.length === 0) {
      return NextResponse.json({ error: "Không có dữ liệu cập nhật" }, { status: 400 });
    }

    updates.push("updated_at = datetime('now')");
    args.push(id);

    await db.execute({
      sql: `UPDATE tasks SET ${updates.join(", ")} WHERE id = ?`,
      args,
    });

    return NextResponse.json({ success: true, message: "Cập nhật công việc thành công" });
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
    await db.execute({
      sql: "DELETE FROM tasks WHERE id = ?",
      args: [id],
    });

    return NextResponse.json({ success: true, message: "Đã xóa công việc" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
