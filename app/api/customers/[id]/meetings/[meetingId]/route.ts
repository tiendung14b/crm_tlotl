import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ensureSalesTables } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import {
  MEETING_STATUS_MAP,
  MEETING_TYPE_MAP,
  sanitizeSafeUrl,
} from "@/lib/sales-constants";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; meetingId: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
    }

    await ensureSalesTables();
    const { id: customerId, meetingId } = await params;

    const existingRes = await db.execute({
      sql: "SELECT * FROM customer_meetings WHERE id = ? AND customer_id = ? LIMIT 1",
      args: [meetingId, customerId],
    });
    if (existingRes.rows.length === 0) {
      return NextResponse.json(
        { error: "Không tìm thấy cuộc họp" },
        { status: 404 }
      );
    }

    const prevStatus = String(existingRes.rows[0].status || "scheduled");
    const body = await req.json();
    const updates: string[] = [];
    const args: (string | number | null)[] = [];
    const nowIso = new Date().toISOString();

    if (body.title !== undefined) {
      const val = String(body.title).trim();
      if (!val) {
        return NextResponse.json(
          { error: "Tiêu đề cuộc họp không được để trống" },
          { status: 400 }
        );
      }
      updates.push("title = ?");
      args.push(val);
    }

    if (body.meeting_type !== undefined) {
      const val = String(body.meeting_type).trim();
      if (!(val in MEETING_TYPE_MAP)) {
        return NextResponse.json(
          { error: "Hình thức cuộc họp không hợp lệ" },
          { status: 400 }
        );
      }
      updates.push("meeting_type = ?");
      args.push(val);
    }

    if (body.scheduled_at !== undefined) {
      const val = String(body.scheduled_at).trim();
      if (!val) {
        return NextResponse.json(
          { error: "Thời gian diễn ra không được để trống" },
          { status: 400 }
        );
      }
      updates.push("scheduled_at = ?");
      args.push(val);
    }

    if (body.duration_minutes !== undefined) {
      updates.push("duration_minutes = ?");
      args.push(
        Math.max(15, Math.min(480, Math.round(Number(body.duration_minutes || 60))))
      );
    }

    if (body.meeting_url !== undefined) {
      const rawUrl = String(body.meeting_url || "").trim();
      if (!rawUrl) {
        updates.push("meeting_url = ?");
        args.push(null);
      } else {
        const safeUrl = sanitizeSafeUrl(rawUrl);
        if (!safeUrl) {
          return NextResponse.json(
            { error: "Link cuộc họp không hợp lệ (chỉ chấp nhận http/https)" },
            { status: 400 }
          );
        }
        updates.push("meeting_url = ?");
        args.push(safeUrl);
      }
    }

    const nullableTextFields = [
      "location",
      "attendees",
      "agenda",
      "summary",
      "next_steps",
      "owner_id",
      "deal_id",
    ] as const;

    for (const field of nullableTextFields) {
      if (body[field] !== undefined) {
        updates.push(`${field} = ?`);
        args.push(body[field] ? String(body[field]).trim() : null);
      }
    }

    let nextStatus = prevStatus;
    if (body.status !== undefined) {
      const val = String(body.status).trim();
      if (!(val in MEETING_STATUS_MAP)) {
        return NextResponse.json(
          { error: "Trạng thái cuộc họp không hợp lệ" },
          { status: 400 }
        );
      }
      nextStatus = val;
      updates.push("status = ?");
      args.push(val);
    }

    if (updates.length > 0) {
      updates.push("updated_at = ?");
      args.push(nowIso, meetingId, customerId);

      await db.execute({
        sql: `UPDATE customer_meetings SET ${updates.join(", ")} WHERE id = ? AND customer_id = ?`,
        args,
      });
    }

    if (nextStatus === "completed" && prevStatus !== "completed") {
      await db.execute({
        sql: "UPDATE customers SET last_interaction_at = ?, updated_at = ? WHERE id = ?",
        args: [nowIso, nowIso, customerId],
      });

      const actId = `act_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const meetingTitle = String(
        body.title || existingRes.rows[0].title || "Cuộc họp"
      );
      const summaryText = String(
        body.summary || existingRes.rows[0].summary || ""
      ).trim();

      await db.execute({
        sql: `
          INSERT INTO sales_activities (id, customer_id, deal_id, user_id, activity_type, title, content, created_at)
          VALUES (?, ?, ?, ?, 'meeting', ?, ?, ?)
        `,
        args: [
          actId,
          customerId,
          existingRes.rows[0].deal_id ? String(existingRes.rows[0].deal_id) : null,
          user.id,
          `Hoàn thành cuộc họp: ${meetingTitle}`,
          summaryText || "Đã cập nhật trạng thái hoàn thành cuộc họp.",
          nowIso,
        ],
      });
    }

    const updatedRes = await db.execute({
      sql: `
        SELECT
          m.*,
          u.name as owner_name,
          u.avatar as owner_avatar,
          d.title as deal_title,
          d.code as deal_code
        FROM customer_meetings m
        LEFT JOIN users u ON m.owner_id = u.id
        LEFT JOIN deals d ON m.deal_id = d.id
        WHERE m.id = ? AND m.customer_id = ?
      `,
      args: [meetingId, customerId],
    });

    const row = updatedRes.rows[0];
    return NextResponse.json({
      meeting: {
        ...row,
        duration_minutes: Number(row.duration_minutes || 60),
      },
    });
  } catch (error: unknown) {
    console.error("PATCH /api/customers/[id]/meetings/[meetingId] error:", error);
    return NextResponse.json(
      { error: "Không thể cập nhật cuộc họp" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string; meetingId: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
    }

    await ensureSalesTables();
    const { id: customerId, meetingId } = await params;

    await db.execute({
      sql: "DELETE FROM customer_meetings WHERE id = ? AND customer_id = ?",
      args: [meetingId, customerId],
    });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error("DELETE /api/customers/[id]/meetings/[meetingId] error:", error);
    return NextResponse.json(
      { error: "Không thể xóa cuộc họp" },
      { status: 500 }
    );
  }
}
