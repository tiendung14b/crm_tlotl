import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ensureSalesTables } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { DEAL_STAGE_MAP, isValidDealStage } from "@/lib/sales-constants";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
    }

    await ensureSalesTables();

    const { searchParams } = new URL(req.url);
    const search = (searchParams.get("search") || "").trim().toLowerCase();
    const stage = (searchParams.get("stage") || "").trim();
    const ownerId = (searchParams.get("ownerId") || "").trim();
    const customerId = (searchParams.get("customerId") || "").trim();

    const conditions: string[] = [];
    const args: (string | number | null)[] = [];

    if (search) {
      const pattern = `%${search}%`;
      conditions.push(
        "(LOWER(d.title) LIKE ? OR LOWER(d.code) LIKE ? OR LOWER(COALESCE(d.destination, '')) LIKE ? OR LOWER(COALESCE(c.full_name, '')) LIKE ? OR LOWER(COALESCE(c.phone, '')) LIKE ?)"
      );
      args.push(pattern, pattern, pattern, pattern, pattern);
    }

    if (stage && stage !== "all") {
      conditions.push("d.stage = ?");
      args.push(stage);
    }

    if (ownerId && ownerId !== "all") {
      conditions.push("d.owner_id = ?");
      args.push(ownerId);
    }

    if (customerId) {
      conditions.push("d.customer_id = ?");
      args.push(customerId);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const dealsRes = await db.execute({
      sql: `
        SELECT
          d.*,
          c.full_name as customer_name,
          c.phone as customer_phone,
          c.email as customer_email,
          c.code as customer_code,
          c.customer_type as customer_type,
          c.company_name as company_name,
          u.name as owner_name,
          u.avatar as owner_avatar
        FROM deals d
        LEFT JOIN customers c ON d.customer_id = c.id
        LEFT JOIN users u ON d.owner_id = u.id
        ${whereClause}
        ORDER BY d.order_index ASC, d.updated_at DESC
      `,
      args,
    });

    const statsRes = await db.execute(`
      SELECT
        COUNT(*) as total_deals,
        SUM(CASE WHEN stage NOT IN ('won', 'lost') THEN 1 ELSE 0 END) as open_deals,
        COALESCE(SUM(CASE WHEN stage NOT IN ('lost') THEN value_vnd ELSE 0 END), 0) as total_pipeline_value,
        COALESCE(SUM(CASE WHEN stage NOT IN ('lost') THEN ROUND(value_vnd * probability / 100.0) ELSE 0 END), 0) as weighted_forecast_value,
        COALESCE(SUM(CASE WHEN stage = 'won' THEN value_vnd ELSE 0 END), 0) as won_value,
        SUM(CASE WHEN stage = 'won' THEN 1 ELSE 0 END) as won_count
      FROM deals
    `);

    const customersRes = await db.execute(`
      SELECT id, code, customer_type, full_name, company_name, representative_name, phone, email
      FROM customers
      ORDER BY full_name ASC
    `);

    const ownersRes = await db.execute(`
      SELECT id, name, avatar, role
      FROM users
      WHERE status = 'active'
      ORDER BY name ASC
    `);

    const deals = dealsRes.rows.map((d) => ({
      ...d,
      value_vnd: Number(d.value_vnd || 0),
      probability: Number(d.probability || 0),
      pax_count: Number(d.pax_count || 1),
      order_index: Number(d.order_index || 0),
    }));

    const st = statsRes.rows[0] || {};
    return NextResponse.json({
      deals,
      stats: {
        totalDeals: Number(st.total_deals || 0),
        openDeals: Number(st.open_deals || 0),
        totalPipelineValue: Number(st.total_pipeline_value || 0),
        weightedForecastValue: Number(st.weighted_forecast_value || 0),
        wonValue: Number(st.won_value || 0),
        wonCount: Number(st.won_count || 0),
      },
      customers: customersRes.rows,
      owners: ownersRes.rows,
    });
  } catch (error: unknown) {
    console.error("GET /api/deals error:", error);
    return NextResponse.json(
      { error: "Không thể tải danh sách Cơ hội / Deals" },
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
    const title = String(body.title || "").trim();
    if (!title) {
      return NextResponse.json(
        { error: "Tên cơ hội / tour là bắt buộc" },
        { status: 400 }
      );
    }

    const rawStage = String(body.stage || "new");
    const stage = isValidDealStage(rawStage) ? rawStage : "new";
    const probability =
      body.probability !== undefined && body.probability !== null && body.probability !== ""
        ? Math.max(0, Math.min(100, Number(body.probability)))
        : DEAL_STAGE_MAP[stage].probability;
    const valueVnd = Math.max(0, Math.round(Number(body.value_vnd || 0)));
    const customerId = body.customer_id ? String(body.customer_id).trim() : null;
    const destination = String(body.destination || "").trim();
    const travelDate = body.travel_date ? String(body.travel_date).trim() : null;
    const paxCount = Math.max(1, Math.round(Number(body.pax_count || 2)));
    const expectedCloseDate = body.expected_close_date
      ? String(body.expected_close_date).trim()
      : null;
    const ownerId = body.owner_id ? String(body.owner_id).trim() : user.id;
    const notes = String(body.notes || "").trim();
    const lostReason = String(body.lost_reason || "").trim();

    // Generate next DL-XXX code
    const codeRes = await db.execute(`SELECT code FROM deals WHERE code LIKE 'DL-%'`);
    let maxNum = 100;
    for (const r of codeRes.rows) {
      const m = String(r.code || "").match(/^DL-(\d+)$/);
      if (m) {
        const n = parseInt(m[1], 10);
        if (n > maxNum) maxNum = n;
      }
    }
    const nextCode = `DL-${maxNum + 1}`;
    const id = `deal_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const nowIso = new Date().toISOString();

    const countStageRes = await db.execute({
      sql: "SELECT COUNT(*) as count FROM deals WHERE stage = ?",
      args: [stage],
    });
    const orderIndex = Number(countStageRes.rows[0]?.count || 0);

    await db.execute({
      sql: `
        INSERT INTO deals (
          id, code, title, customer_id, stage, probability, value_vnd,
          destination, travel_date, pax_count, expected_close_date, owner_id,
          notes, lost_reason, order_index, last_interaction_at, created_at, updated_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      args: [
        id,
        nextCode,
        title,
        customerId,
        stage,
        probability,
        valueVnd,
        destination,
        travelDate,
        paxCount,
        expectedCloseDate,
        ownerId,
        notes,
        lostReason,
        orderIndex,
        nowIso,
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
        id,
        user.id,
        `Tạo cơ hội mới (${nextCode})`,
        `Khởi tạo cơ hội "${title}" ở giai đoạn ${DEAL_STAGE_MAP[stage].title}.`,
        nowIso,
      ],
    });

    if (customerId) {
      await db.execute({
        sql: "UPDATE customers SET last_interaction_at = ?, updated_at = ? WHERE id = ?",
        args: [nowIso, nowIso, customerId],
      });
    }

    const createdRes = await db.execute({
      sql: `
        SELECT
          d.*,
          c.full_name as customer_name,
          c.phone as customer_phone,
          c.email as customer_email,
          c.code as customer_code,
          c.customer_type as customer_type,
          c.company_name as company_name,
          u.name as owner_name,
          u.avatar as owner_avatar
        FROM deals d
        LEFT JOIN customers c ON d.customer_id = c.id
        LEFT JOIN users u ON d.owner_id = u.id
        WHERE d.id = ?
      `,
      args: [id],
    });

    const row = createdRes.rows[0];
    return NextResponse.json(
      {
        deal: {
          ...row,
          value_vnd: Number(row.value_vnd || 0),
          probability: Number(row.probability || 0),
          pax_count: Number(row.pax_count || 1),
          order_index: Number(row.order_index || 0),
        },
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("POST /api/deals error:", error);
    return NextResponse.json(
      { error: "Không thể tạo cơ hội mới" },
      { status: 500 }
    );
  }
}
