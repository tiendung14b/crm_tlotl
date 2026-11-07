import { NextResponse } from "next/server";
import { db } from "@/lib/db";

const RECOMMENDER_API_URL = process.env.RECOMMENDER_API_URL || "http://localhost:8000";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(req.url);
    const topK = searchParams.get("top_k") || "4";

    const pyRes = await fetch(
      `${RECOMMENDER_API_URL}/api/locations/${encodeURIComponent(id)}/similar?top_k=${topK}`
    );

    if (!pyRes.ok) {
      const err = await pyRes.json().catch(() => ({}));
      return NextResponse.json(
        { error: err.detail || "Không tìm thấy địa điểm tương tự" },
        { status: pyRes.status }
      );
    }

    const pyData = await pyRes.json();
    const results = pyData.data || [];

    const locIds = results.map((r: any) => r.location_id).filter(Boolean);

    let enrichedMap: Record<string, any> = {};
    if (locIds.length > 0) {
      const placeholders = locIds.map(() => "?").join(",");
      const dbRes = await db.execute({
        sql: `SELECT id, name, city, address, latitude, longitude, image_url, ticket_price, open_hours, close_hours FROM locations WHERE id IN (${placeholders})`,
        args: locIds,
      });

      for (const row of dbRes.rows) {
        enrichedMap[String(row.id)] = {
          db_name: row.name,
          city: row.city,
          address: row.address,
          latitude: row.latitude !== null ? Number(row.latitude) : null,
          longitude: row.longitude !== null ? Number(row.longitude) : null,
          image_url: row.image_url,
          ticket_price: row.ticket_price,
          open_hours: row.open_hours,
          close_hours: row.close_hours,
        };
      }
    }

    const enrichedResults = results.map((item: any) => {
      const dbInfo = enrichedMap[item.location_id] || {};
      return {
        ...item,
        location_name: dbInfo.db_name || item.location_name,
        city: dbInfo.city || "Việt Nam",
        address: dbInfo.address || null,
        latitude: dbInfo.latitude || null,
        longitude: dbInfo.longitude || null,
        image_url: dbInfo.image_url || "https://images.unsplash.com/photo-1528127269322-539801943592?w=800",
        ticket_price: dbInfo.ticket_price || "Miễn phí",
        open_hours: item.open_hours || dbInfo.open_hours || "08:00",
        close_hours: item.close_hours || dbInfo.close_hours || "18:00",
      };
    });

    return NextResponse.json({
      ...pyData,
      data: enrichedResults,
    });
  } catch (error: any) {
    console.error("GET /api/recommender/similar error:", error);
    return NextResponse.json(
      { error: error.message || "Lỗi khi tìm địa điểm tương tự" },
      { status: 500 }
    );
  }
}
