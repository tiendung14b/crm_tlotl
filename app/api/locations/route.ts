import { NextResponse } from "next/server";
import { db, Location } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const city = searchParams.get("city") || "";
    const type = searchParams.get("type") || "";
    const sort = searchParams.get("sort") || "reviews"; // reviews, rating, name, newest
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.max(1, Math.min(100, parseInt(searchParams.get("limit") || "12")));
    const offset = (page - 1) * limit;

    let whereConditions: string[] = ["1=1"];
    let args: any[] = [];

    if (search.trim()) {
      whereConditions.push("(name LIKE ? OR description LIKE ? OR address LIKE ?)");
      const term = `%${search.trim()}%`;
      args.push(term, term, term);
    }

    if (city.trim() && city !== "all") {
      whereConditions.push("city = ?");
      args.push(city.trim());
    }

    if (type.trim() && type !== "all") {
      whereConditions.push("location_type = ?");
      args.push(type.trim());
    }

    let orderBy = "review_count DESC";
    if (sort === "rating") {
      orderBy = "rating_avg DESC, review_count DESC";
    } else if (sort === "name") {
      orderBy = "name ASC";
    } else if (sort === "newest") {
      orderBy = "created_at DESC";
    }

    const whereClause = whereConditions.join(" AND ");

    // Count total matching
    const countRes = await db.execute({
      sql: `SELECT COUNT(*) as count FROM locations WHERE ${whereClause}`,
      args,
    });
    const total = Number(countRes.rows[0]?.count || 0);

    // Fetch locations
    const listRes = await db.execute({
      sql: `
        SELECT * FROM locations
        WHERE ${whereClause}
        ORDER BY ${orderBy}
        LIMIT ? OFFSET ?
      `,
      args: [...args, limit, offset],
    });

    const locations: Location[] = listRes.rows.map((r: any) => ({
      id: String(r.id),
      name: String(r.name),
      original_name: r.original_name ? String(r.original_name) : null,
      url: r.url ? String(r.url) : null,
      description: r.description ? String(r.description) : null,
      location_type: String(r.location_type || "attraction"),
      open_hours: r.open_hours ? String(r.open_hours) : null,
      close_hours: r.close_hours ? String(r.close_hours) : null,
      address: r.address ? String(r.address) : null,
      city: r.city ? String(r.city) : null,
      latitude: r.latitude !== null ? Number(r.latitude) : null,
      longitude: r.longitude !== null ? Number(r.longitude) : null,
      image_url: r.image_url ? String(r.image_url) : null,
      gallery: r.gallery ? String(r.gallery) : null,
      ticket_price: r.ticket_price ? String(r.ticket_price) : null,
      contact_phone: r.contact_phone ? String(r.contact_phone) : null,
      website: r.website ? String(r.website) : null,
      status: (r.status as any) || "active",
      rating_avg: Number(r.rating_avg || 0),
      review_count: Number(r.review_count || 0),
      created_at: String(r.created_at || ""),
      updated_at: String(r.updated_at || ""),
    }));

    // Summary stats
    const statsRes = await db.execute(`
      SELECT 
        COUNT(*) as total_locations,
        COUNT(DISTINCT city) as total_cities,
        SUM(review_count) as total_reviews,
        AVG(rating_avg) as avg_rating
      FROM locations
    `);
    const statsRow = statsRes.rows[0] || {};

    // Available cities for filter
    const citiesRes = await db.execute(`
      SELECT DISTINCT city, COUNT(*) as count 
      FROM locations 
      WHERE city IS NOT NULL AND city != '' 
      GROUP BY city 
      ORDER BY count DESC
    `);
    const cities = citiesRes.rows.map((r: any) => ({
      city: String(r.city),
      count: Number(r.count),
    }));

    return NextResponse.json({
      success: true,
      data: locations,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
      stats: {
        totalLocations: Number(statsRow.total_locations || 0),
        totalCities: Number(statsRow.total_cities || 0),
        totalReviews: Number(statsRow.total_reviews || 0),
        avgRating: Number(Number(statsRow.avg_rating || 0).toFixed(1)),
      },
      cities,
    });
  } catch (error: any) {
    console.error("GET /api/locations error:", error);
    return NextResponse.json(
      { error: error.message || "Lỗi khi lấy danh sách địa điểm" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    // Allow admin, manager or logged in users; fallback gracefully
    const body = await req.json();

    const {
      id: customId,
      name,
      original_name,
      url,
      description,
      location_type = "attraction",
      open_hours,
      close_hours,
      address,
      city,
      latitude,
      longitude,
      image_url,
      gallery,
      ticket_price,
      contact_phone,
      website,
      status = "active",
    } = body;

    if (!name || !name.trim()) {
      return NextResponse.json(
        { error: "Tên địa điểm là bắt buộc" },
        { status: 400 }
      );
    }

    // Preserve custom ID if provided (crucial for training sync) or generate UUID
    const finalId = customId && customId.trim() ? customId.trim() : crypto.randomUUID();

    // Check if ID already exists
    const checkRes = await db.execute({
      sql: "SELECT id FROM locations WHERE id = ? LIMIT 1",
      args: [finalId],
    });

    if (checkRes.rows.length > 0) {
      return NextResponse.json(
        { error: `Địa điểm với ID '${finalId}' đã tồn tại trong hệ thống!` },
        { status: 409 }
      );
    }

    const galleryJson = typeof gallery === "string" ? gallery : JSON.stringify(gallery || []);

    await db.execute({
      sql: `
        INSERT INTO locations (
          id, name, original_name, url, description, location_type,
          open_hours, close_hours, address, city, latitude, longitude,
          image_url, gallery, ticket_price, contact_phone, website,
          status, rating_avg, review_count, created_at, updated_at
        ) VALUES (
          ?, ?, ?, ?, ?, ?,
          ?, ?, ?, ?, ?, ?,
          ?, ?, ?, ?, ?,
          ?, 0, 0, datetime('now'), datetime('now')
        )
      `,
      args: [
        finalId,
        name.trim(),
        original_name ? original_name.trim() : null,
        url ? url.trim() : null,
        description ? description.trim() : null,
        location_type,
        open_hours ? open_hours.trim() : null,
        close_hours ? close_hours.trim() : null,
        address ? address.trim() : null,
        city ? city.trim() : null,
        latitude !== undefined && latitude !== null ? Number(latitude) : null,
        longitude !== undefined && longitude !== null ? Number(longitude) : null,
        image_url ? image_url.trim() : null,
        galleryJson,
        ticket_price ? ticket_price.trim() : null,
        contact_phone ? contact_phone.trim() : null,
        website ? website.trim() : null,
        status,
      ],
    });

    const createdRes = await db.execute({
      sql: "SELECT * FROM locations WHERE id = ? LIMIT 1",
      args: [finalId],
    });

    return NextResponse.json({
      success: true,
      message: "Tạo địa điểm mới thành công!",
      data: createdRes.rows[0],
    });
  } catch (error: any) {
    console.error("POST /api/locations error:", error);
    return NextResponse.json(
      { error: error.message || "Lỗi khi tạo địa điểm mới" },
      { status: 500 }
    );
  }
}
