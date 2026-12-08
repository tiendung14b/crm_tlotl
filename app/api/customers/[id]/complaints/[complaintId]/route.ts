import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ensureSalesTables } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import {
  COMPLAINT_CATEGORY_MAP,
  COMPLAINT_SEVERITY_MAP,
  COMPLAINT_STATUS_MAP,
} from "@/lib/sales-constants";
import {
  normalizeComplaintRow,
  sanitizeDocumentLinks,
} from "@/lib/customer-helpers";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; complaintId: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
    }

    await ensureSalesTables();
    const { id: customerId, complaintId } = await params;

    const existingRes = await db.execute({
      sql: "SELECT * FROM customer_complaints WHERE id = ? AND customer_id = ? LIMIT 1",
      args: [complaintId, customerId],
    });
    if (existingRes.rows.length === 0) {
      return NextResponse.json(
        { error: "Không tìm thấy phiếu khiếu nại" },
        { status: 404 }
      );
    }

    const existing = existingRes.rows[0];
    const prevStatus = String(existing.status || "open");
    const body = await req.json();
    const updates: string[] = [];
    const args: (string | number | null)[] = [];
    const nowIso = new Date().toISOString();

    if (body.title !== undefined) {
      const val = String(body.title).trim();
      if (!val) {
        return NextResponse.json(
          { error: "Tiêu đề khiếu nại không được để trống" },
          { status: 400 }
        );
      }
      updates.push("title = ?");
      args.push(val);
    }

    if (body.category !== undefined) {
      const val = String(body.category).trim();
      if (!(val in COMPLAINT_CATEGORY_MAP)) {
        return NextResponse.json(
          { error: "Phân loại khiếu nại không hợp lệ" },
          { status: 400 }
        );
      }
      updates.push("category = ?");
      args.push(val);
    }

    if (body.severity !== undefined) {
      const val = String(body.severity).trim();
      if (!(val in COMPLAINT_SEVERITY_MAP)) {
        return NextResponse.json(
          { error: "Mức độ nghiêm trọng không hợp lệ" },
          { status: 400 }
        );
      }
      updates.push("severity = ?");
      args.push(val);
    }

    let nextStatus = prevStatus;
    if (body.status !== undefined) {
      const val = String(body.status).trim();
      if (!(val in COMPLAINT_STATUS_MAP)) {
        return NextResponse.json(
          { error: "Trạng thái khiếu nại không hợp lệ" },
          { status: 400 }
        );
      }
      nextStatus = val;
      updates.push("status = ?");
      args.push(val);

      const isResolvedState = val === "resolved" || val === "closed";
      const wasResolvedState =
        prevStatus === "resolved" || prevStatus === "closed";
      if (isResolvedState && !wasResolvedState) {
        updates.push("resolved_at = ?");
        args.push(nowIso);
      } else if (!isResolvedState && wasResolvedState) {
        updates.push("resolved_at = ?");
        args.push(null);
      }
    }

    if (body.evidence_urls !== undefined) {
      const evidenceResult = sanitizeDocumentLinks(body.evidence_urls);
      if (evidenceResult.error) {
        return NextResponse.json(
          { error: evidenceResult.error },
          { status: 400 }
        );
      }
      updates.push("evidence_urls_json = ?");
      args.push(JSON.stringify(evidenceResult.items));
    }

    const nullableFields = [
      "description",
      "assignee_id",
      "reported_by",
      "due_date",
      "resolution",
      "deal_id",
    ] as const;

    for (const field of nullableFields) {
      if (body[field] !== undefined) {
        updates.push(`${field} = ?`);
        args.push(body[field] ? String(body[field]).trim() : null);
      }
    }

    if (body.channel !== undefined) {
      updates.push("channel = ?");
      args.push(String(body.channel || "email").trim() || "email");
    }

    if (updates.length > 0) {
      updates.push("updated_at = ?");
      args.push(nowIso, complaintId, customerId);

      await db.execute({
        sql: `UPDATE customer_complaints SET ${updates.join(", ")} WHERE id = ? AND customer_id = ?`,
        args,
      });
    }

    const becameResolved =
      (nextStatus === "resolved" || nextStatus === "closed") &&
      prevStatus !== "resolved" &&
      prevStatus !== "closed";

    if (becameResolved) {
      const actId = `act_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const resolutionNote = String(
        body.resolution || existing.resolution || ""
      ).trim();

      await db.execute({
        sql: `
          INSERT INTO sales_activities (id, customer_id, deal_id, user_id, activity_type, title, content, created_at)
          VALUES (?, ?, ?, ?, 'note', ?, ?, ?)
        `,
        args: [
          actId,
          customerId,
          existing.deal_id ? String(existing.deal_id) : null,
          user.id,
          `Giải quyết khiếu nại ${String(existing.code)}: ${String(body.title || existing.title)}`,
          resolutionNote || "Đã chuyển trạng thái hoàn tất xử lý khiếu nại.",
          nowIso,
        ],
      });

      await db.execute({
        sql: "UPDATE customers SET last_interaction_at = ?, updated_at = ? WHERE id = ?",
        args: [nowIso, nowIso, customerId],
      });
    }

    const updatedRes = await db.execute({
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
        WHERE cp.id = ? AND cp.customer_id = ?
      `,
      args: [complaintId, customerId],
    });

    return NextResponse.json({
      complaint: normalizeComplaintRow(
        updatedRes.rows[0] as unknown as Record<string, unknown>
      ),
    });
  } catch (error: unknown) {
    console.error(
      "PATCH /api/customers/[id]/complaints/[complaintId] error:",
      error
    );
    return NextResponse.json(
      { error: "Không thể cập nhật phiếu khiếu nại" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string; complaintId: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
    }

    await ensureSalesTables();
    const { id: customerId, complaintId } = await params;

    await db.execute({
      sql: "DELETE FROM customer_complaints WHERE id = ? AND customer_id = ?",
      args: [complaintId, customerId],
    });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error(
      "DELETE /api/customers/[id]/complaints/[complaintId] error:",
      error
    );
    return NextResponse.json(
      { error: "Không thể xóa phiếu khiếu nại" },
      { status: 500 }
    );
  }
}
