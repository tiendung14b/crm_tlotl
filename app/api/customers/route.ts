import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ensureSalesTables } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { isValidCustomerStatus } from "@/lib/sales-constants";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
    }

    await ensureSalesTables();

    const { searchParams } = new URL(req.url);
    const search = (searchParams.get("search") || "").trim().toLowerCase();
    const status = (searchParams.get("status") || "").trim();
    const source = (searchParams.get("source") || "").trim();
    const ownerId = (searchParams.get("ownerId") || "").trim();

    const conditions: string[] = [];
    const args: (string | number | null)[] = [];

    if (search) {
      const pattern = `%${search}%`;
      conditions.push(
        "(LOWER(c.full_name) LIKE ? OR LOWER(c.phone) LIKE ? OR LOWER(COALESCE(c.email, '')) LIKE ? OR LOWER(c.code) LIKE ? OR LOWER(COALESCE(c.travel_preferences, '')) LIKE ?)"
      );
      args.push(pattern, pattern, pattern, pattern, pattern);
    }

    if (status && status !== "all") {
      conditions.push("c.status = ?");
      args.push(status);
    }

    if (source && source !== "all") {
      conditions.push("c.source = ?");
      args.push(source);
    }

    if (ownerId && ownerId !== "all") {
      conditions.push("c.owner_id = ?");
      args.push(ownerId);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const customersRes = await db.execute({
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
        ${whereClause}
        ORDER BY c.last_interaction_at DESC, c.created_at DESC
      `,
      args,
    });

    const statsRes = await db.execute(`
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN status = 'consulting' THEN 1 ELSE 0 END) as consulting,
        SUM(CASE WHEN status = 'booked' THEN 1 ELSE 0 END) as booked,
        SUM(CASE WHEN status = 'vip' THEN 1 ELSE 0 END) as vip,
        COALESCE((SELECT SUM(value_vnd) FROM deals WHERE stage = 'won' AND customer_id IS NOT NULL), 0) as total_won_value
      FROM customers
    `);

    const ownersRes = await db.execute(`
      SELECT id, name, avatar, role
      FROM users
      WHERE status = 'active'
      ORDER BY name ASC
    `);

    const customers = customersRes.rows.map((row) => ({
      ...row,
      deals_count: Number(row.deals_count || 0),
      open_deals_count: Number(row.open_deals_count || 0),
      total_won_value: Number(row.total_won_value || 0),
      total_pipeline_value: Number(row.total_pipeline_value || 0),
    }));

    const st = statsRes.rows[0] || {};
    return NextResponse.json({
      customers,
      stats: {
        total: Number(st.total || 0),
        consulting: Number(st.consulting || 0),
        booked: Number(st.booked || 0),
        vip: Number(st.vip || 0),
        totalWonValue: Number(st.total_won_value || 0),
      },
      owners: ownersRes.rows,
    });
  } catch (error: unknown) {
    console.error("GET /api/customers error:", error);
    return NextResponse.json(
      { error: "Không thể tải danh sách khách hàng B2C" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
    }

    await ensureSalesTables();

    const body = await req.json();
    const fullName = String(body.full_name || "").trim();
    const phone = String(body.phone || "").trim();

    if (!fullName || !phone) {
      return NextResponse.json(
        { error: "Họ và tên và Số điện thoại là bắt buộc" },
        { status: 400 }
      );
    }

    const email = body.email ? String(body.email).trim() : null;
    const city = body.city ? String(body.city).trim() : null;
    const address = body.address ? String(body.address).trim() : null;
    const source = String(body.source || "Facebook").trim() || "Facebook";
    const status = isValidCustomerStatus(String(body.status || "new"))
      ? String(body.status)
      : "new";
    const travelPreferences = String(body.travel_preferences || "").trim();
    const notes = String(body.notes || "").trim();
    const ownerId = body.owner_id ? String(body.owner_id).trim() : user.id;

    // Generate next KH-XXX code safely
    const codeRes = await db.execute(`SELECT code FROM customers WHERE code LIKE 'KH-%'`);
    let maxNum = 0;
    for (const r of codeRes.rows) {
      const m = String(r.code || "").match(/^KH-(\d+)$/);
      if (m) {
        const n = parseInt(m[1], 10);
        if (n > maxNum) maxNum = n;
      }
    }
    const nextCode = `KH-${String(maxNum + 1).padStart(3, "0")}`;
    const id = `cust_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const nowIso = new Date().toISOString();

    await db.execute({
      sql: `
        INSERT INTO customers (
          id, code, full_name, phone, email, city, address,
          source, status, travel_preferences, notes, owner_id,
          last_interaction_at, created_at, updated_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      args: [
        id,
        nextCode,
        fullName,
        phone,
        email,
        city,
        address,
        source,
        status,
        travelPreferences,
        notes,
        ownerId,
        nowIso,
        nowIso,
        nowIso,
      ],
    });

    // Log creation activity
    const actId = `act_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    await db.execute({
      sql: `
        INSERT INTO sales_activities (id, customer_id, deal_id, user_id, activity_type, title, content, created_at)
        VALUES (?, ?, NULL, ?, 'note', ?, ?, ?)
      `,
      args: [
        actId,
        id,
        user.id,
        "Tạo hồ sơ khách hàng B2C",
        `Thêm mới khách hàng ${fullName} (${phone}) từ nguồn ${source}.`,
        nowIso,
      ],
    });

    const createdRes = await db.execute({
      sql: `
        SELECT c.*, u.name as owner_name, u.avatar as owner_avatar
        FROM customers c
        LEFT JOIN users u ON c.owner_id = u.id
        WHERE c.id = ?
      `,
      args: [id],
    });

    return NextResponse.json(
      { customer: createdRes.rows[0] },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("POST /api/customers error:", error);
    return NextResponse.json(
      { error: "Không thể tạo khách hàng mới" },
      { status: 500 }
    );
  }
}
