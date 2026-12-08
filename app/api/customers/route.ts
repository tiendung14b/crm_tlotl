import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ensureSalesTables } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { isValidCustomerStatus, sanitizeSafeUrl } from "@/lib/sales-constants";
import {
  normalizeCustomerRow,
  sanitizeCustomFields,
  sanitizeDocumentLinks,
} from "@/lib/customer-helpers";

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
    const rawType = (searchParams.get("type") || "all").trim().toLowerCase();
    const customerTypeFilter =
      rawType === "b2b" || rawType === "b2c" ? rawType : "all";

    const conditions: string[] = [];
    const args: (string | number | null)[] = [];

    if (customerTypeFilter !== "all") {
      conditions.push("c.customer_type = ?");
      args.push(customerTypeFilter);
    }

    if (search) {
      const pattern = `%${search}%`;
      conditions.push(
        `(
          LOWER(c.full_name) LIKE ?
          OR LOWER(COALESCE(c.company_name, '')) LIKE ?
          OR LOWER(COALESCE(c.representative_name, '')) LIKE ?
          OR LOWER(COALESCE(c.tax_code, '')) LIKE ?
          OR LOWER(COALESCE(c.industry, '')) LIKE ?
          OR LOWER(c.phone) LIKE ?
          OR LOWER(COALESCE(c.email, '')) LIKE ?
          OR LOWER(c.code) LIKE ?
          OR LOWER(COALESCE(c.travel_preferences, '')) LIKE ?
        )`
      );
      args.push(
        pattern,
        pattern,
        pattern,
        pattern,
        pattern,
        pattern,
        pattern,
        pattern,
        pattern
      );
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

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const customersRes = await db.execute({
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
        ${whereClause}
        ORDER BY c.last_interaction_at DESC, c.created_at DESC
      `,
      args,
    });

    const statsTypeWhere =
      customerTypeFilter !== "all" ? "WHERE customer_type = ?" : "";
    const statsTypeArgs =
      customerTypeFilter !== "all" ? [customerTypeFilter] : [];

    const statsRes = await db.execute({
      sql: `
        SELECT
          COUNT(*) as total,
          SUM(CASE WHEN status = 'consulting' THEN 1 ELSE 0 END) as consulting,
          SUM(CASE WHEN status = 'booked' THEN 1 ELSE 0 END) as booked,
          SUM(CASE WHEN status = 'vip' THEN 1 ELSE 0 END) as vip,
          COALESCE((
            SELECT SUM(d.value_vnd)
            FROM deals d
            JOIN customers dc ON d.customer_id = dc.id
            WHERE d.stage = 'won' ${
              customerTypeFilter !== "all" ? "AND dc.customer_type = ?" : ""
            }
          ), 0) as total_won_value
        FROM customers
        ${statsTypeWhere}
      `,
      args:
        customerTypeFilter !== "all"
          ? [customerTypeFilter, ...statsTypeArgs]
          : [],
    });

    const globalCountsRes = await db.execute(`
      SELECT
        SUM(CASE WHEN customer_type = 'b2c' THEN 1 ELSE 0 END) as total_b2c,
        SUM(CASE WHEN customer_type = 'b2b' THEN 1 ELSE 0 END) as total_b2b,
        COALESCE((SELECT COUNT(*) FROM customer_complaints WHERE status NOT IN ('resolved', 'closed')), 0) as open_complaints,
        COALESCE((SELECT COUNT(*) FROM customer_meetings WHERE status IN ('scheduled', 'rescheduled')), 0) as upcoming_meetings
      FROM customers
    `);

    const ownersRes = await db.execute(`
      SELECT id, name, avatar, role
      FROM users
      WHERE status = 'active'
      ORDER BY name ASC
    `);

    const customers = customersRes.rows.map((row) =>
      normalizeCustomerRow(row as unknown as Record<string, unknown>)
    );

    const st = statsRes.rows[0] || {};
    const gc = globalCountsRes.rows[0] || {};

    return NextResponse.json({
      customers,
      stats: {
        total: Number(st.total || 0),
        consulting: Number(st.consulting || 0),
        booked: Number(st.booked || 0),
        vip: Number(st.vip || 0),
        totalWonValue: Number(st.total_won_value || 0),
        totalB2C: Number(gc.total_b2c || 0),
        totalB2B: Number(gc.total_b2b || 0),
        openComplaints: Number(gc.open_complaints || 0),
        upcomingMeetings: Number(gc.upcoming_meetings || 0),
      },
      owners: ownersRes.rows,
    });
  } catch (error: unknown) {
    console.error("GET /api/customers error:", error);
    return NextResponse.json(
      { error: "Không thể tải danh sách khách hàng" },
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
    const customerType = body.customer_type === "b2b" ? "b2b" : "b2c";

    const companyName = body.company_name
      ? String(body.company_name).trim()
      : "";
    const representativeName = body.representative_name
      ? String(body.representative_name).trim()
      : "";
    const representativeTitle = body.representative_title
      ? String(body.representative_title).trim()
      : null;
    const taxCode = body.tax_code ? String(body.tax_code).trim() : null;
    const industry = body.industry ? String(body.industry).trim() : null;
    const companySize = body.company_size
      ? String(body.company_size).trim()
      : null;

    let website: string | null = null;
    if (body.website && String(body.website).trim()) {
      const safeWebsite = sanitizeSafeUrl(String(body.website));
      if (!safeWebsite) {
        return NextResponse.json(
          { error: "Website doanh nghiệp không hợp lệ (chỉ chấp nhận http/https)" },
          { status: 400 }
        );
      }
      website = safeWebsite;
    }

    const phone = String(body.phone || "").trim();
    const rawFullName = String(body.full_name || "").trim();
    const fullName =
      customerType === "b2b" ? companyName || rawFullName : rawFullName;

    if (customerType === "b2b") {
      if (!companyName || !representativeName || !phone) {
        return NextResponse.json(
          {
            error:
              "Với khách hàng B2B, Tên công ty, Tên người đại diện và Số điện thoại là bắt buộc",
          },
          { status: 400 }
        );
      }
    } else if (!fullName || !phone) {
      return NextResponse.json(
        { error: "Họ và tên và Số điện thoại là bắt buộc" },
        { status: 400 }
      );
    }

    const docsResult = sanitizeDocumentLinks(body.documents);
    if (docsResult.error) {
      return NextResponse.json({ error: docsResult.error }, { status: 400 });
    }

    const customFieldsResult = sanitizeCustomFields(body.custom_fields);
    if (customFieldsResult.error) {
      return NextResponse.json(
        { error: customFieldsResult.error },
        { status: 400 }
      );
    }

    const email = body.email ? String(body.email).trim() : null;
    const city = body.city ? String(body.city).trim() : null;
    const address = body.address ? String(body.address).trim() : null;
    const source =
      String(
        body.source ||
          (customerType === "b2b" ? "Đối tác giới thiệu" : "Facebook")
      ).trim() || (customerType === "b2b" ? "Đối tác giới thiệu" : "Facebook");
    const status = isValidCustomerStatus(String(body.status || "new"))
      ? String(body.status)
      : "new";
    const travelPreferences = String(body.travel_preferences || "").trim();
    const notes = String(body.notes || "").trim();
    const ownerId = body.owner_id ? String(body.owner_id).trim() : user.id;

    // Generate next code safely (B2B-XXX for B2B, KH-XXX for B2C)
    const codePrefix = customerType === "b2b" ? "B2B" : "KH";
    const codeRes = await db.execute({
      sql: `SELECT code FROM customers WHERE code LIKE ?`,
      args: [`${codePrefix}-%`],
    });
    const codeRegex = new RegExp(`^${codePrefix}-(\\d+)$`);
    let maxNum = 0;
    for (const r of codeRes.rows) {
      const m = String(r.code || "").match(codeRegex);
      if (m) {
        const n = parseInt(m[1], 10);
        if (n > maxNum) maxNum = n;
      }
    }
    const nextCode = `${codePrefix}-${String(maxNum + 1).padStart(3, "0")}`;
    const id = `cust_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const nowIso = new Date().toISOString();

    await db.execute({
      sql: `
        INSERT INTO customers (
          id, code, customer_type, full_name, company_name,
          representative_name, representative_title, tax_code, industry,
          company_size, website, phone, email, city, address,
          source, status, travel_preferences, notes,
          documents_json, custom_fields_json, owner_id,
          last_interaction_at, created_at, updated_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      args: [
        id,
        nextCode,
        customerType,
        fullName,
        customerType === "b2b" ? companyName : companyName || null,
        representativeName || null,
        representativeTitle,
        taxCode,
        industry,
        companySize,
        website,
        phone,
        email,
        city,
        address,
        source,
        status,
        travelPreferences,
        notes,
        JSON.stringify(docsResult.items),
        JSON.stringify(customFieldsResult.items),
        ownerId,
        nowIso,
        nowIso,
        nowIso,
      ],
    });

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
        customerType === "b2b"
          ? "Tạo hồ sơ khách hàng B2B"
          : "Tạo hồ sơ khách hàng B2C",
        customerType === "b2b"
          ? `Thêm mới doanh nghiệp ${companyName} (Đại diện: ${representativeName} - ${phone}) từ nguồn ${source}.`
          : `Thêm mới khách hàng ${fullName} (${phone}) từ nguồn ${source}.`,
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
      {
        customer: normalizeCustomerRow(
          createdRes.rows[0] as unknown as Record<string, unknown>
        ),
      },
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
