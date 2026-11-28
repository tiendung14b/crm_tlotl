import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ensureSalesTables } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
    }

    await ensureSalesTables();
    const { id: dealId } = await params;

    const dealCheck = await db.execute({
      sql: "SELECT id FROM deals WHERE id = ? LIMIT 1",
      args: [dealId],
    });
    if (dealCheck.rows.length === 0) {
      return NextResponse.json({ error: "Không tìm thấy cơ hội" }, { status: 404 });
    }

    const body = await req.json();
    const title = String(body.title || "").trim();
    if (!title) {
      return NextResponse.json(
        { error: "Tên đầu việc là bắt buộc" },
        { status: 400 }
      );
    }

    const dueDate = body.due_date ? String(body.due_date).trim() : null;
    const taskId = `dt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    await db.execute({
      sql: `
        INSERT INTO deal_tasks (id, deal_id, title, due_date, completed)
        VALUES (?, ?, ?, ?, 0)
      `,
      args: [taskId, dealId, title, dueDate],
    });

    const createdRes = await db.execute({
      sql: "SELECT * FROM deal_tasks WHERE id = ?",
      args: [taskId],
    });

    const row = createdRes.rows[0];
    return NextResponse.json(
      { task: { ...row, completed: Number(row.completed || 0) } },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("POST /api/deals/[id]/tasks error:", error);
    return NextResponse.json(
      { error: "Không thể thêm đầu việc" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
    }

    await ensureSalesTables();
    const { id: dealId } = await params;
    const body = await req.json();
    const taskId = String(body.taskId || "").trim();

    if (!taskId) {
      return NextResponse.json({ error: "Thiếu taskId" }, { status: 400 });
    }

    const updates: string[] = [];
    const args: (string | number | null)[] = [];

    if (body.completed !== undefined) {
      updates.push("completed = ?");
      args.push(body.completed ? 1 : 0);
    }
    if (body.title !== undefined) {
      const val = String(body.title).trim();
      if (!val) {
        return NextResponse.json({ error: "Tên đầu việc không được để trống" }, { status: 400 });
      }
      updates.push("title = ?");
      args.push(val);
    }
    if (body.due_date !== undefined) {
      updates.push("due_date = ?");
      args.push(body.due_date ? String(body.due_date).trim() : null);
    }

    if (updates.length > 0) {
      args.push(taskId, dealId);
      await db.execute({
        sql: `UPDATE deal_tasks SET ${updates.join(", ")} WHERE id = ? AND deal_id = ?`,
        args,
      });
    }

    const res = await db.execute({
      sql: "SELECT * FROM deal_tasks WHERE id = ? AND deal_id = ?",
      args: [taskId, dealId],
    });
    if (res.rows.length === 0) {
      return NextResponse.json({ error: "Không tìm thấy đầu việc" }, { status: 404 });
    }

    const row = res.rows[0];
    return NextResponse.json({
      task: { ...row, completed: Number(row.completed || 0) },
    });
  } catch (error: unknown) {
    console.error("PATCH /api/deals/[id]/tasks error:", error);
    return NextResponse.json(
      { error: "Không thể cập nhật đầu việc" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
    }

    await ensureSalesTables();
    const { id: dealId } = await params;
    const { searchParams } = new URL(req.url);
    const taskId = (searchParams.get("taskId") || "").trim();

    if (!taskId) {
      return NextResponse.json({ error: "Thiếu taskId" }, { status: 400 });
    }

    await db.execute({
      sql: "DELETE FROM deal_tasks WHERE id = ? AND deal_id = ?",
      args: [taskId, dealId],
    });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error("DELETE /api/deals/[id]/tasks error:", error);
    return NextResponse.json(
      { error: "Không thể xóa đầu việc" },
      { status: 500 }
    );
  }
}
