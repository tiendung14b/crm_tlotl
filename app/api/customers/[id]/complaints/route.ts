import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ensureSalesTables } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import {
  COMPLAINT_CATEGORY_MAP,
  COMPLAINT_SEVERITY_MAP,
  COMPLAINT_STATUS_MAP,
  ComplaintCategoryId,
  ComplaintSeverityId,
  ComplaintStatusId,
} from "@/lib/sales-constants";
import {
  normalizeComplaintRow,
  sanitizeDocumentLinks,
} from "@/lib/customer-helpers";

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
          cp.*,
          u.name as assignee_name,
          u.avatar as assignee_avatar,
          d.title as deal_title,
          d.code as deal_code
        FROM customer_complaints cp
        LEFT JOIN users u ON cp.assignee_id = u.id
        LEFT JOIN deals d ON cp.deal_id = d.id
        WHERE cp.customer_id = ?
        ORDER BY cp.created_at DESC
      `,
      args: [customerId],
    });

    return NextResponse.json({
      complaints: res.rows.map((cp) =>
        normalizeComplaintRow(cp as unknown as Record<string, unknown>)
      ),
    });
  } catch (error: unknown) {
    console.error("GET /api/customers/[id]/complaints error:", error);
    return NextResponse.json(
      { error: "Không thể tải danh sách khiếu nại" },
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
    if (!title) {
      return NextResponse.json(
        { error: "Tiêu đề phiếu khiếu nại là bắt buộc" },
        { status: 400 }
      );
    }

    const rawCategory = String(body.category || "service").trim();
    const category: ComplaintCategoryId =
      rawCategory in COMPLAINT_CATEGORY_MAP
        ? (rawCategory as ComplaintCategoryId)
        : "service";

    const rawSeverity = String(body.severity || "medium").trim();
    const severity: ComplaintSeverityId =
      rawSeverity in COMPLAINT_SEVERITY_MAP
        ? (rawSeverity as ComplaintSeverityId)
        : "medium";

    const rawStatus = String(body.status || "open").trim();
    const status: ComplaintStatusId =
      rawStatus in COMPLAINT_STATUS_MAP
        ? (rawStatus as ComplaintStatusId)
        : "open";

    const evidenceResult = sanitizeDocumentLinks(body.evidence_urls);
    if (evidenceResult.error) {
      return NextResponse.json(
        { error: evidenceResult.error },
        { status: 400 }
      );
    }

    const codeRes = await db.execute(
      `SELECT code FROM customer_complaints WHERE code LIKE 'KN-%'`
    );
    let maxNum = 0;
    for (const r of codeRes.rows) {
      const m = String(r.code || "").match(/^KN-(\d+)$/);
      if (m) {
        const n = parseInt(m[1], 10);
        if (n > maxNum) maxNum = n;
      }
    }
    const nextCode = `KN-${String(maxNum + 1).padStart(3, "0")}`;

    const complaintId = `cmp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const nowIso = new Date().toISOString();
    const resolvedAt =
      status === "resolved" || status === "closed" ? nowIso : null;

    const dealId = body.deal_id ? String(body.deal_id).trim() : null;
    const description = body.description ? String(body.description).trim() : null;
    const assigneeId = body.assignee_id
      ? String(body.assignee_id).trim()
      : user.id;
    const reportedBy = body.reported_by ? String(body.reported_by).trim() : null;
    const channel = String(body.channel || "email").trim() || "email";
    const dueDate = body.due_date ? String(body.due_date).trim() : null;
    const resolution = body.resolution ? String(body.resolution).trim() : null;

    await db.execute({
      sql: `
        INSERT INTO customer_complaints (
          id, code, customer_id, deal_id, title, description, category,
          severity, status, assignee_id, reported_by, channel, due_date,
          resolution, evidence_urls_json, resolved_at, created_by, created_at, updated_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      args: [
        complaintId,
        nextCode,
        customerId,
        dealId,
        title,
        description,
        category,
        severity,
        status,
        assigneeId,
        reportedBy,
        channel,
        dueDate,
        resolution,
        JSON.stringify(evidenceResult.items),
        resolvedAt,
        user.id,
        nowIso,
        nowIso,
      ],
    });

    const actId = `act_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    await db.execute({
      sql: `
        INSERT INTO sales_activities (id, customer_id, deal_id, user_id, activity_type, title, content, created_at)
        VALUES (?, ?, ?, ?, 'note', ?, ?, ?)
      `,
      args: [
        actId,
        customerId,
        dealId,
        user.id,
        `Tiếp nhận khiếu nại ${nextCode}: ${title}`,
        `Mức độ: ${COMPLAINT_SEVERITY_MAP[severity].label} · Phân loại: ${COMPLAINT_CATEGORY_MAP[category].label}`,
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
          cp.*,
          u.name as assignee_name,
          u.avatar as assignee_avatar,
          d.title as deal_title,
          d.code as deal_code
        FROM customer_complaints cp
        LEFT JOIN users u ON cp.assignee_id = u.id
        LEFT JOIN deals d ON cp.deal_id = d.id
        WHERE cp.id = ?
      `,
      args: [complaintId],
    });

    return NextResponse.json(
      {
        complaint: normalizeComplaintRow(
          createdRes.rows[0] as unknown as Record<string, unknown>
        ),
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("POST /api/customers/[id]/complaints error:", error);
    return NextResponse.json(
      { error: "Không thể tạo phiếu khiếu nại" },
      { status: 500 }
    );
  }
}
