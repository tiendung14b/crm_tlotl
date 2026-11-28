import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ensureSalesTables } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";

const ALLOWED_TYPES = new Set(["note", "call", "zalo", "email", "meeting"]);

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

    const dealRes = await db.execute({
      sql: "SELECT id, customer_id FROM deals WHERE id = ? LIMIT 1",
      args: [dealId],
    });
    if (dealRes.rows.length === 0) {
      return NextResponse.json({ error: "Không tìm thấy cơ hội" }, { status: 404 });
    }

    const customerId = dealRes.rows[0].customer_id
      ? String(dealRes.rows[0].customer_id)
      : null;

    const body = await req.json();
    const rawType = String(body.activity_type || "note").trim();
    const activityType = ALLOWED_TYPES.has(rawType) ? rawType : "note";
    const title = String(body.title || "").trim();
    const content = String(body.content || "").trim();

    if (!title && !content) {
      return NextResponse.json(
        { error: "Vui lòng nhập tiêu đề hoặc nội dung ghi chú" },
        { status: 400 }
      );
    }

    const finalTitle =
      title ||
      (activityType === "call"
        ? "Ghi nhận cuộc gọi"
        : activityType === "zalo"
          ? "Trao đổi qua Zalo"
          : activityType === "email"
            ? "Gửi Email báo giá"
            : activityType === "meeting"
              ? "Gặp mặt khách hàng"
              : "Ghi chú cơ hội");

    const actId = `act_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const nowIso = new Date().toISOString();

    await db.execute({
      sql: `
        INSERT INTO sales_activities (id, customer_id, deal_id, user_id, activity_type, title, content, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `,
      args: [actId, customerId, dealId, user.id, activityType, finalTitle, content, nowIso],
    });

    await db.execute({
      sql: "UPDATE deals SET last_interaction_at = ?, updated_at = ? WHERE id = ?",
      args: [nowIso, nowIso, dealId],
    });

    if (customerId) {
      await db.execute({
        sql: "UPDATE customers SET last_interaction_at = ?, updated_at = ? WHERE id = ?",
        args: [nowIso, nowIso, customerId],
      });
    }

    const createdRes = await db.execute({
      sql: `
        SELECT a.*, u.name as user_name, u.avatar as user_avatar
        FROM sales_activities a
        LEFT JOIN users u ON a.user_id = u.id
        WHERE a.id = ?
      `,
      args: [actId],
    });

    return NextResponse.json({ activity: createdRes.rows[0] }, { status: 201 });
  } catch (error: unknown) {
    console.error("POST /api/deals/[id]/activities error:", error);
    return NextResponse.json(
      { error: "Không thể lưu hoạt động" },
      { status: 500 }
    );
  }
}
