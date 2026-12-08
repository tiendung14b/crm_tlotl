import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ensureSalesTables } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import {
  MEETING_STATUS_MAP,
  MEETING_TYPE_MAP,
  MeetingStatusId,
  MeetingTypeId,
  sanitizeSafeUrl,
} from "@/lib/sales-constants";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
    }

    await ensureSalesTables();
    const { id: customerId } = await params;

    const custRes = await db.execute({
      sql: "SELECT id FROM customers WHERE id = ? LIMIT 1",
      args: [customerId],
    });
    if (custRes.rows.length === 0) {
      return NextResponse.json(
        { error: "Không tìm thấy khách hàng" },
        { status: 404 }
      );
    }

    const res = await db.execute({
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
        WHERE m.customer_id = ?
        ORDER BY m.scheduled_at DESC, m.created_at DESC
      `,
      args: [customerId],
    });

    return NextResponse.json({
      meetings: res.rows.map((m) => ({
        ...m,
        duration_minutes: Number(m.duration_minutes || 60),
      })),
    });
  } catch (error: unknown) {
    console.error("GET /api/customers/[id]/meetings error:", error);
    return NextResponse.json(
      { error: "Không thể tải danh sách cuộc họp" },
      { status: 500 }
    );
  }
}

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
    const { id: customerId } = await params;

    const custRes = await db.execute({
      sql: "SELECT id FROM customers WHERE id = ? LIMIT 1",
      args: [customerId],
    });
    if (custRes.rows.length === 0) {
      return NextResponse.json(
        { error: "Không tìm thấy khách hàng" },
        { status: 404 }
      );
    }

    const body = await req.json();
    const title = String(body.title || "").trim();
    const scheduledAt = String(body.scheduled_at || "").trim();

    if (!title || !scheduledAt) {
      return NextResponse.json(
        { error: "Tiêu đề cuộc họp và Thời gian diễn ra là bắt buộc" },
        { status: 400 }
      );
    }

    const rawType = String(body.meeting_type || "online").trim();
    const meetingType: MeetingTypeId =
      rawType in MEETING_TYPE_MAP ? (rawType as MeetingTypeId) : "online";

    const rawStatus = String(body.status || "scheduled").trim();
    const status: MeetingStatusId =
      rawStatus in MEETING_STATUS_MAP
        ? (rawStatus as MeetingStatusId)
        : "scheduled";

    let meetingUrl: string | null = null;
    if (body.meeting_url && String(body.meeting_url).trim()) {
      const safeUrl = sanitizeSafeUrl(String(body.meeting_url));
      if (!safeUrl) {
        return NextResponse.json(
          { error: "Link cuộc họp không hợp lệ (chỉ chấp nhận http/https)" },
          { status: 400 }
        );
      }
      meetingUrl = safeUrl;
    }

    const durationMinutes = Math.max(
      15,
      Math.min(480, Math.round(Number(body.duration_minutes || 60)))
    );
    const dealId = body.deal_id ? String(body.deal_id).trim() : null;
    const location = body.location ? String(body.location).trim() : null;
    const attendees = body.attendees ? String(body.attendees).trim() : null;
    const agenda = body.agenda ? String(body.agenda).trim() : null;
    const summary = body.summary ? String(body.summary).trim() : null;
    const nextSteps = body.next_steps ? String(body.next_steps).trim() : null;
    const ownerId = body.owner_id ? String(body.owner_id).trim() : user.id;

    const meetingId = `mtg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const nowIso = new Date().toISOString();

    await db.execute({
      sql: `
        INSERT INTO customer_meetings (
          id, customer_id, deal_id, title, meeting_type, scheduled_at,
          duration_minutes, location, meeting_url, attendees, agenda,
          summary, next_steps, status, owner_id, created_by, created_at, updated_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      args: [
        meetingId,
        customerId,
        dealId,
        title,
        meetingType,
        scheduledAt,
        durationMinutes,
        location,
        meetingUrl,
        attendees,
        agenda,
        summary,
        nextSteps,
        status,
        ownerId,
        user.id,
        nowIso,
        nowIso,
      ],
    });

    const actId = `act_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    await db.execute({
      sql: `
        INSERT INTO sales_activities (id, customer_id, deal_id, user_id, activity_type, title, content, created_at)
        VALUES (?, ?, ?, ?, 'meeting', ?, ?, ?)
      `,
      args: [
        actId,
        customerId,
        dealId,
        user.id,
        `Lên lịch cuộc họp: ${title}`,
        `Thời gian: ${scheduledAt}${location ? ` · Địa điểm: ${location}` : ""}${attendees ? ` · Thành phần: ${attendees}` : ""}`,
        nowIso,
      ],
    });

    await db.execute({
      sql: "UPDATE customers SET last_interaction_at = ?, updated_at = ? WHERE id = ?",
      args: [nowIso, nowIso, customerId],
    });

    const createdRes = await db.execute({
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
        WHERE m.id = ?
      `,
      args: [meetingId],
    });

    const row = createdRes.rows[0];
    return NextResponse.json(
      {
        meeting: {
          ...row,
          duration_minutes: Number(row.duration_minutes || 60),
        },
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("POST /api/customers/[id]/meetings error:", error);
    return NextResponse.json(
      { error: "Không thể tạo cuộc họp mới" },
      { status: 500 }
    );
  }
}
