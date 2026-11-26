import { NextResponse } from "next/server";
import { db } from "@/lib/db";

const RECOMMENDER_API_URL = process.env.RECOMMENDER_API_URL || "http://localhost:8000";

export async function GET() {
  try {
    const res = await fetch(`${RECOMMENDER_API_URL}/health`, { cache: "no-store" });
    if (!res.ok) {
      return NextResponse.json({
        status: "offline",
        message: "Không thể kết nối tới Recommender Python API server",
      }, { status: 503 });
    }
    const data = await res.json();
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({
      status: "error",
      message: error.message || "Lỗi kết nối API Server",
    }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Call Python Hybrid Recommender API
    const pyRes = await fetch(`${RECOMMENDER_API_URL}/api/recommend`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!pyRes.ok) {
      const errData = await pyRes.json().catch(() => ({}));
      return NextResponse.json(
        { error: errData.detail || "Lỗi từ Recommender API Service" },
        { status: pyRes.status }
      );
    }

    const pyData = await pyRes.json();
    const results = pyData.data || [];

    // Extract all location IDs
    const locIds = results.map((r: any) => r.location_id).filter(Boolean);

    let enrichedMap: Record<string, any> = {};
    if (locIds.length > 0) {
      const placeholders = locIds.map(() => "?").join(",");
      const dbRes = await db.execute({
        sql: `SELECT id, name, city, address, latitude, longitude, image_url, gallery, ticket_price, open_hours, close_hours FROM locations WHERE id IN (${placeholders})`,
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
          gallery: row.gallery,
          ticket_price: row.ticket_price,
          open_hours: row.open_hours,
          close_hours: row.close_hours,
        };
      }
    }

    // Merge AI recommendations with DB metadata
    const enrichedResults = results.map((item: any) => {
      const dbInfo = enrichedMap[item.location_id] || {};
      return {
        ...item,
        location_name: dbInfo.db_name || item.location_name,
        city: dbInfo.city || item.city || "Việt Nam",
        address: dbInfo.address || item.address || null,
        latitude: dbInfo.latitude ?? item.latitude ?? null,
        longitude: dbInfo.longitude ?? item.longitude ?? null,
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
    console.error("POST /api/recommender error:", error);
    return NextResponse.json(
      { error: error.message || "Lỗi khi xử lý gợi ý địa điểm" },
      { status: 500 }
    );
  }
}
