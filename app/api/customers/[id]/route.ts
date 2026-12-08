import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ensureSalesTables } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import {
  isValidCustomerStatus,
  parseJsonArray,
  sanitizeSafeUrl,
} from "@/lib/sales-constants";
import {
  normalizeComplaintRow,
  normalizeCustomerRow,
  sanitizeCustomFields,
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
    const { id } = await params;

    const custRes = await db.execute({
      sql: `
        SELECT
          c.*,
          u.name as owner_name,
          u.avatar as owner_avatar,
          COALESCE((SELECT COUNT(*) FROM deals d WHERE d.customer_id = c.id), 0) as deals_count,
          COALESCE((SELECT COUNT(*) FROM deals d WHERE d.customer_id = c.id AND d.stage NOT IN ('won', 'lost')), 0) as open_deals_count,
          COALESCE((SELECT SUM(d.value_vnd) FROM deals d WHERE d.customer_id = c.id AND d.stage = 'won'), 0) as total_won_value,
          COALESCE((SELECT SUM(d.value_vnd) FROM deals d WHERE d.customer_id = c.id AND d.stage NOT IN ('lost')), 0) as total_pipeline_value,
          COALESCE((SELECT COUNT(*) FROM customer_meetings m WHERE m.customer_id = c.id), 0) as meetings_count,
          COALESCE((SELECT COUNT(*) FROM customer_complaints cp WHERE cp.customer_id = c.id AND cp.status NOT IN ('resolved', 'closed')), 0) as open_complaints_count,
          COALESCE((SELECT COUNT(*) FROM tasks t WHERE t.customer_id = c.id AND t.status != 'done'), 0) as open_tasks_count
        FROM customers c
        LEFT JOIN users u ON c.owner_id = u.id
        WHERE c.id = ?
        LIMIT 1
      `,
      args: [id],
    });

    if (custRes.rows.length === 0) {
      return NextResponse.json(
        { error: "Không tìm thấy khách hàng" },
        { status: 404 }
      );
    }

    const [
      dealsRes,
      activitiesRes,
      meetingsRes,
      complaintsRes,
      tasksRes,
      ownersRes,
    ] = await Promise.all([
      db.execute({
        sql: `
          SELECT
            d.*,
            u.name as owner_name,
            u.avatar as owner_avatar
          FROM deals d
          LEFT JOIN users u ON d.owner_id = u.id
          WHERE d.customer_id = ?
          ORDER BY d.updated_at DESC
        `,
        args: [id],
      }),
      db.execute({
        sql: `
          SELECT
            a.*,
            u.name as user_name,
            u.avatar as user_avatar,
            d.title as deal_title,
            d.code as deal_code
          FROM sales_activities a
          LEFT JOIN users u ON a.user_id = u.id
          LEFT JOIN deals d ON a.deal_id = d.id
          WHERE a.customer_id = ?
          ORDER BY a.created_at DESC
        `,
        args: [id],
      }),
      db.execute({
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
        args: [id],
      }),
      db.execute({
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
        args: [id],
      }),
      db.execute({
        sql: `
          SELECT
            t.*,
            u.name as assignee_name,
            u.avatar as assignee_avatar,
            u.role as assignee_role,
            r.name as reporter_name,
            r.avatar as reporter_avatar
          FROM tasks t
          LEFT JOIN users u ON t.assignee_id = u.id
          LEFT JOIN users r ON t.reporter_id = r.id
          WHERE t.customer_id = ?
          ORDER BY CASE WHEN t.status = 'done' THEN 1 ELSE 0 END, t.created_at DESC
        `,
        args: [id],
      }),
      db.execute(`
        SELECT id, name, avatar, role
        FROM users
        WHERE status = 'active'
        ORDER BY name ASC
      `),
    ]);

    const customer = normalizeCustomerRow(
      custRes.rows[0] as unknown as Record<string, unknown>
    );

    const tasks = tasksRes.rows.map((r) => ({
      ...r,
      estimated_hours: Number(r.estimated_hours || 0),
      order_index: Number(r.order_index || 0),
      images: parseJsonArray<string>(r.images),
    }));

    return NextResponse.json({
      customer,
      deals: dealsRes.rows.map((d) => ({
        ...d,
        value_vnd: Number(d.value_vnd || 0),
        probability: Number(d.probability || 0),
        pax_count: Number(d.pax_count || 0),
      })),
      activities: activitiesRes.rows,
      meetings: meetingsRes.rows.map((m) => ({
        ...m,
        duration_minutes: Number(m.duration_minutes || 60),
      })),
      complaints: complaintsRes.rows.map((cp) =>
        normalizeComplaintRow(cp as unknown as Record<string, unknown>)
      ),
      tasks,
      owners: ownersRes.rows,
    });
  } catch (error: unknown) {
    console.error("GET /api/customers/[id] error:", error);
    return NextResponse.json(
      { error: "Không thể tải chi tiết khách hàng" },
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
    const { id } = await params;

    const existingRes = await db.execute({
      sql: "SELECT * FROM customers WHERE id = ? LIMIT 1",
      args: [id],
    });
    if (existingRes.rows.length === 0) {
      return NextResponse.json(
        { error: "Không tìm thấy khách hàng" },
        { status: 404 }
      );
    }

    const existing = existingRes.rows[0];
    const body = await req.json();
    const updates: string[] = [];
    const args: (string | number | null)[] = [];

    const nextType =
      body.customer_type !== undefined
        ? body.customer_type === "b2b"
          ? "b2b"
          : "b2c"
        : existing.customer_type === "b2b"
          ? "b2b"
          : "b2c";

    if (body.customer_type !== undefined) {
      updates.push("customer_type = ?");
      args.push(nextType);
    }

    if (body.company_name !== undefined) {
      const val = body.company_name ? String(body.company_name).trim() : null;
      if (nextType === "b2b" && !val) {
        return NextResponse.json(
          { error: "Tên công ty không được để trống" },
          { status: 400 }
        );
      }
      updates.push("company_name = ?");
      args.push(val);

      if (nextType === "b2b" && body.full_name === undefined && val) {
        updates.push("full_name = ?");
        args.push(val);
      }
    }

    if (body.representative_name !== undefined) {
      const val = body.representative_name
        ? String(body.representative_name).trim()
        : null;
      if (nextType === "b2b" && !val) {
        return NextResponse.json(
          { error: "Tên người đại diện không được để trống" },
          { status: 400 }
        );
      }
      updates.push("representative_name = ?");
      args.push(val);
    }

    if (body.representative_title !== undefined) {
      updates.push("representative_title = ?");
      args.push(
        body.representative_title
          ? String(body.representative_title).trim()
          : null
      );
    }

    if (body.tax_code !== undefined) {
      updates.push("tax_code = ?");
      args.push(body.tax_code ? String(body.tax_code).trim() : null);
    }

    if (body.industry !== undefined) {
      updates.push("industry = ?");
      args.push(body.industry ? String(body.industry).trim() : null);
    }

    if (body.company_size !== undefined) {
      updates.push("company_size = ?");
      args.push(body.company_size ? String(body.company_size).trim() : null);
    }

    if (body.website !== undefined) {
      const rawWeb = String(body.website || "").trim();
      if (!rawWeb) {
        updates.push("website = ?");
        args.push(null);
      } else {
        const safeWeb = sanitizeSafeUrl(rawWeb);
        if (!safeWeb) {
          return NextResponse.json(
            {
              error:
                "Website doanh nghiệp không hợp lệ (chỉ chấp nhận http/https)",
            },
            { status: 400 }
          );
        }
        updates.push("website = ?");
        args.push(safeWeb);
      }
    }

    if (body.full_name !== undefined) {
      const val = String(body.full_name).trim();
      if (!val) {
        return NextResponse.json(
          { error: "Tên khách hàng không được để trống" },
          { status: 400 }
        );
      }
      updates.push("full_name = ?");
      args.push(val);
    }

    if (body.phone !== undefined) {
      const val = String(body.phone).trim();
      if (!val) {
        return NextResponse.json(
          { error: "Số điện thoại không được để trống" },
          { status: 400 }
        );
      }
      updates.push("phone = ?");
      args.push(val);
    }

    if (body.email !== undefined) {
      updates.push("email = ?");
      args.push(body.email ? String(body.email).trim() : null);
    }
    if (body.city !== undefined) {
      updates.push("city = ?");
      args.push(body.city ? String(body.city).trim() : null);
    }
    if (body.address !== undefined) {
      updates.push("address = ?");
      args.push(body.address ? String(body.address).trim() : null);
    }
    if (body.source !== undefined) {
      updates.push("source = ?");
      args.push(String(body.source || "Khác").trim());
    }
    if (body.status !== undefined) {
      const s = String(body.status);
      if (!isValidCustomerStatus(s)) {
        return NextResponse.json(
          { error: "Trạng thái không hợp lệ" },
          { status: 400 }
        );
      }
      updates.push("status = ?");
      args.push(s);
    }
    if (body.travel_preferences !== undefined) {
      updates.push("travel_preferences = ?");
      args.push(String(body.travel_preferences || "").trim());
    }
    if (body.notes !== undefined) {
      updates.push("notes = ?");
      args.push(String(body.notes || "").trim());
    }
    if (body.owner_id !== undefined) {
      updates.push("owner_id = ?");
      args.push(body.owner_id ? String(body.owner_id).trim() : null);
    }

    if (body.documents !== undefined) {
      const docsResult = sanitizeDocumentLinks(body.documents);
      if (docsResult.error) {
        return NextResponse.json({ error: docsResult.error }, { status: 400 });
      }
      updates.push("documents_json = ?");
      args.push(JSON.stringify(docsResult.items));
    }

    if (body.custom_fields !== undefined) {
      const cfResult = sanitizeCustomFields(body.custom_fields);
      if (cfResult.error) {
        return NextResponse.json({ error: cfResult.error }, { status: 400 });
      }
      updates.push("custom_fields_json = ?");
      args.push(JSON.stringify(cfResult.items));
    }

    if (updates.length > 0) {
      updates.push("updated_at = ?");
      args.push(new Date().toISOString());
      args.push(id);

      await db.execute({
        sql: `UPDATE customers SET ${updates.join(", ")} WHERE id = ?`,
        args,
      });
    }

    const updatedRes = await db.execute({
      sql: `
        SELECT c.*, u.name as owner_name, u.avatar as owner_avatar
        FROM customers c
        LEFT JOIN users u ON c.owner_id = u.id
        WHERE c.id = ?
      `,
      args: [id],
    });

    return NextResponse.json({
      customer: normalizeCustomerRow(
        updatedRes.rows[0] as unknown as Record<string, unknown>
      ),
    });
  } catch (error: unknown) {
    console.error("PATCH /api/customers/[id] error:", error);
    return NextResponse.json(
      { error: "Không thể cập nhật thông tin khách hàng" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
    }

    await ensureSalesTables();
    const { id } = await params;

    const existingRes = await db.execute({
      sql: "SELECT id FROM customers WHERE id = ? LIMIT 1",
      args: [id],
    });
    if (existingRes.rows.length === 0) {
      return NextResponse.json(
        { error: "Không tìm thấy khách hàng" },
        { status: 404 }
      );
    }

    await db.execute({
      sql: "UPDATE deals SET customer_id = NULL WHERE customer_id = ?",
      args: [id],
    });
    await db.execute({
      sql: "UPDATE tasks SET customer_id = NULL WHERE customer_id = ?",
      args: [id],
    });
    await db.execute({
      sql: "DELETE FROM customer_meetings WHERE customer_id = ?",
      args: [id],
    });
    await db.execute({
      sql: "DELETE FROM customer_complaints WHERE customer_id = ?",
      args: [id],
    });
    await db.execute({
      sql: "DELETE FROM sales_activities WHERE customer_id = ? AND deal_id IS NULL",
      args: [id],
    });
    await db.execute({
      sql: "UPDATE sales_activities SET customer_id = NULL WHERE customer_id = ?",
      args: [id],
    });
    await db.execute({
      sql: "DELETE FROM customers WHERE id = ?",
      args: [id],
    });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error("DELETE /api/customers/[id] error:", error);
    return NextResponse.json(
      { error: "Không thể xóa khách hàng" },
      { status: 500 }
    );
  }
}
