import { NextResponse } from "next/server";
import { db } from "@/lib/db";

const RECOMMENDER_API_URL = process.env.RECOMMENDER_API_URL || "http://127.0.0.1:8000";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const pyRes = await fetch(`${RECOMMENDER_API_URL}/api/recommend/restaurants`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!pyRes.ok) {
      const errData = await pyRes.json().catch(() => ({}));
      return NextResponse.json(
        { error: errData.detail || "Lỗi từ Restaurant Recommender Service" },
        { status: pyRes.status }
      );
    }

    const pyData = await pyRes.json();
    const results = pyData.data || [];

    const locIds = results.map((r: any) => r.location_id).filter(Boolean);
    let enrichedMap: Record<string, any> = {};

    if (locIds.length > 0) {
      try {
        const placeholders = locIds.map(() => "?").join(",");
        const dbRes = await db.execute({
          sql: `
            SELECT id, name, city, address, latitude, longitude, image_url, gallery, ticket_price, open_hours, close_hours, description
            FROM locations
            WHERE id IN (${placeholders})
          `,
          args: locIds,
        });

        for (const row of dbRes.rows) {
          let galleryArr: string[] = [];
          try {
            if (row.gallery && typeof row.gallery === "string") {
              galleryArr = JSON.parse(row.gallery);
            }
          } catch {}

          enrichedMap[String(row.id)] = {
            name: row.name,
            city: row.city,
            address: row.address,
            latitude: row.latitude !== null ? Number(row.latitude) : null,
            longitude: row.longitude !== null ? Number(row.longitude) : null,
            image_url: row.image_url,
            gallery: galleryArr,
            ticket_price: row.ticket_price,
            open_hours: row.open_hours,
            close_hours: row.close_hours,
            description: row.description,
          };
        }
      } catch (dbErr) {
        console.warn("⚠️ Warning: DB enrichment transient error in restaurants (falling back):", dbErr);
      }
    }

    const enrichedResults = results.map((item: any) => {
      const dbInfo = enrichedMap[item.location_id] || {};
      return {
        ...item,
        location_name: dbInfo.name || item.location_name,
        city: dbInfo.city || item.city || "Hà Nội",
        address: dbInfo.address || item.address,
        latitude: dbInfo.latitude ?? item.latitude ?? null,
        longitude: dbInfo.longitude ?? item.longitude ?? null,
        image_url: dbInfo.image_url || "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800",
        ticket_price: dbInfo.ticket_price || "50.000đ - 100.000đ",
        open_hours: dbInfo.open_hours || "08:00",
        close_hours: dbInfo.close_hours || "22:00",
      };
    });

    return NextResponse.json({
      ...pyData,
      data: enrichedResults,
    });
  } catch (error: any) {
    console.error("POST /api/recommender/restaurants error:", error);
    return NextResponse.json(
      { error: error.message || "Lỗi khi gợi ý quán ăn ẩm thực" },
      { status: 500 }
    );
  }
}
