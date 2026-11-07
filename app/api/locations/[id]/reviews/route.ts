import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.max(1, Math.min(100, parseInt(searchParams.get("limit") || "20")));
    const offset = (page - 1) * limit;

    const countRes = await db.execute({
      sql: "SELECT COUNT(*) as count FROM location_reviews WHERE location_id = ?",
      args: [id],
    });
    const total = Number(countRes.rows[0]?.count || 0);

    const listRes = await db.execute({
      sql: `
        SELECT * FROM location_reviews
        WHERE location_id = ?
        ORDER BY date DESC, created_at DESC
        LIMIT ? OFFSET ?
      `,
      args: [id, limit, offset],
    });

    return NextResponse.json({
      success: true,
      data: listRes.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (error: any) {
    console.error("GET /api/locations/[id]/reviews error:", error);
    return NextResponse.json(
      { error: error.message || "Lỗi khi lấy danh sách đánh giá" },
      { status: 500 }
    );
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: locationId } = await params;
    const body = await req.json();

    const {
      author = "Khách du lịch",
      country = "Việt Nam",
      contributions = "1",
      group_type = "Tự do",
      rating = 5,
      date,
      title = "",
      content = "",
    } = body;

    const reviewId = crypto.randomUUID();
    const reviewDate = date || new Date().toISOString().split("T")[0];
    const numRating = Math.max(1, Math.min(5, Number(rating) || 5));

    await db.execute({
      sql: `
        INSERT INTO location_reviews (
          id, location_id, author, country, contributions, group_type,
          rating, date, title, content, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
      `,
      args: [
        reviewId,
        locationId,
        author.trim(),
        country.trim(),
        contributions.trim(),
        group_type.trim(),
        numRating,
        reviewDate,
        title.trim(),
        content.trim(),
      ],
    });

    // Recalculate stats for location
    const statRes = await db.execute({
      sql: `
        SELECT COUNT(*) as count, AVG(rating) as avg_rating
        FROM location_reviews
        WHERE location_id = ?
      `,
      args: [locationId],
    });

    const newCount = Number(statRes.rows[0]?.count || 0);
    const newAvg = Number(Number(statRes.rows[0]?.avg_rating || 5).toFixed(1));

    await db.execute({
      sql: `
        UPDATE locations
        SET review_count = ?, rating_avg = ?, updated_at = datetime('now')
        WHERE id = ?
      `,
      args: [newCount, newAvg, locationId],
    });

    return NextResponse.json({
      success: true,
      message: "Thêm đánh giá thành công!",
      data: {
        id: reviewId,
        location_id: locationId,
        rating: numRating,
        author,
      },
    });
  } catch (error: any) {
    console.error("POST /api/locations/[id]/reviews error:", error);
    return NextResponse.json(
      { error: error.message || "Lỗi khi thêm đánh giá" },
      { status: 500 }
    );
  }
}
