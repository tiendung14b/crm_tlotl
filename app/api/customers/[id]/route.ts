import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ensureSalesTables } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { isValidCustomerStatus } from "@/lib/sales-constants";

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
          COALESCE((SELECT SUM(d.value_vnd) FROM deals d WHERE d.customer_id = c.id AND d.stage NOT IN ('lost')), 0) as total_pipeline_value
        FROM customers c
        LEFT JOIN users u ON c.owner_id = u.id
        WHERE c.id = ?
        LIMIT 1
      `,
      args: [id],
    });

    if (custRes.rows.length === 0) {
      return NextResponse.json({ error: "Không tìm thấy khách hàng" }, { status: 404 });
    }

    const dealsRes = await db.execute({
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
    });

    const activitiesRes = await db.execute({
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
    });

    const ownersRes = await db.execute(`
      SELECT id, name, avatar, role
      FROM users
      WHERE status = 'active'
      ORDER BY name ASC
    `);

    const row = custRes.rows[0];
    return NextResponse.json({
      customer: {
        ...row,
        deals_count: Number(row.deals_count || 0),
        open_deals_count: Number(row.open_deals_count || 0),
        total_won_value: Number(row.total_won_value || 0),
        total_pipeline_value: Number(row.total_pipeline_value || 0),
      },
      deals: dealsRes.rows.map((d) => ({
        ...d,
        value_vnd: Number(d.value_vnd || 0),
        probability: Number(d.probability || 0),
        pax_count: Number(d.pax_count || 0),
      })),
      activities: activitiesRes.rows,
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
      return NextResponse.json({ error: "Không tìm thấy khách hàng" }, { status: 404 });
    }

    const body = await req.json();
    const updates: string[] = [];
    const args: (string | number | null)[] = [];

    if (body.full_name !== undefined) {
      const val = String(body.full_name).trim();
      if (!val) {
        return NextResponse.json({ error: "Họ và tên không được để trống" }, { status: 400 });
      }
      updates.push("full_name = ?");
      args.push(val);
    }
    if (body.phone !== undefined) {
      const val = String(body.phone).trim();
      if (!val) {
        return NextResponse.json({ error: "Số điện thoại không được để trống" }, { status: 400 });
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
      args.push(String(body.source || "Facebook").trim());
    }
    if (body.status !== undefined) {
      const s = String(body.status);
      if (!isValidCustomerStatus(s)) {
        return NextResponse.json({ error: "Trạng thái không hợp lệ" }, { status: 400 });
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

    return NextResponse.json({ customer: updatedRes.rows[0] });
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
      return NextResponse.json({ error: "Không tìm thấy khách hàng" }, { status: 404 });
    }

    // Unlink deals safely before deleting customer
    await db.execute({
      sql: "UPDATE deals SET customer_id = NULL WHERE customer_id = ?",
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
