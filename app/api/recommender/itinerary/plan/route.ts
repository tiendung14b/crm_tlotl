import { NextResponse } from "next/server";
import { db } from "@/lib/db";

const RECOMMENDER_API_URL = process.env.RECOMMENDER_API_URL || "http://127.0.0.1:8000";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Call Python FastAPI Itinerary Planner
    const pyRes = await fetch(`${RECOMMENDER_API_URL}/api/itinerary/plan`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!pyRes.ok) {
      const errData = await pyRes.json().catch(() => ({}));
      return NextResponse.json(
        { error: errData.detail || "Lỗi từ Recommender Itinerary Service" },
        { status: pyRes.status }
      );
    }

    const pyData = await pyRes.json();
    const itinerary = pyData.data;

    if (!itinerary || !Array.isArray(itinerary.days)) {
      return NextResponse.json(pyData);
    }

    // Collect all location IDs across all days
    const allLocationIds: string[] = [];
    for (const day of itinerary.days) {
      if (Array.isArray(day.schedule_items)) {
        for (const item of day.schedule_items) {
          const locId = item.details?.location_id;
          if (locId && !allLocationIds.includes(locId)) {
            allLocationIds.push(locId);
          }
        }
      }
    }

    // Fetch DB enrichment for photos, full addresses, coordinates, and prices
    const dbEnrichmentMap: Record<string, any> = {};
    if (allLocationIds.length > 0) {
      try {
        const placeholders = allLocationIds.map(() => "?").join(",");
        const dbRes = await db.execute({
          sql: `
            SELECT id, name, city, address, latitude, longitude, image_url, gallery, ticket_price, open_hours, close_hours, contact_phone, description
            FROM locations
            WHERE id IN (${placeholders})
          `,
          args: allLocationIds,
        });

        for (const row of dbRes.rows) {
          let galleryArr: string[] = [];
          try {
            if (row.gallery && typeof row.gallery === "string") {
              galleryArr = JSON.parse(row.gallery);
            }
          } catch {}

          dbEnrichmentMap[String(row.id)] = {
            db_name: row.name,
            city: row.city,
            address: row.address,
            latitude: row.latitude !== null ? Number(row.latitude) : null,
            longitude: row.longitude !== null ? Number(row.longitude) : null,
            image_url: row.image_url,
            gallery: galleryArr,
            ticket_price: row.ticket_price,
            open_hours: row.open_hours,
            close_hours: row.close_hours,
            contact_phone: row.contact_phone,
            db_desc: row.description,
          };
        }
      } catch (dbErr) {
        console.warn("⚠️ Warning: DB enrichment transient error (falling back gracefully):", dbErr);
      }
    }

    // Merge enrichment into schedule items
    const enrichedDays = itinerary.days.map((day: any) => ({
      ...day,
      schedule_items: day.schedule_items.map((item: any) => {
        const locId = item.details?.location_id;
        const dbInfo = locId ? dbEnrichmentMap[locId] : null;

        const defaultImage = item.item_type === "restaurant"
          ? "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800"
          : "https://images.unsplash.com/photo-1528127269322-539801943592?w=800";

        const enrichedDetails = {
          ...item.details,
          location_name: dbInfo?.db_name || item.details?.location_name,
          city: dbInfo?.city || item.details?.city || itinerary.city,
          address: dbInfo?.address || item.details?.address,
          latitude: dbInfo?.latitude ?? null,
          longitude: dbInfo?.longitude ?? null,
          image_url: dbInfo?.image_url || defaultImage,
          gallery: dbInfo?.gallery && dbInfo.gallery.length > 0 ? dbInfo.gallery : [dbInfo?.image_url || defaultImage],
          ticket_price: dbInfo?.ticket_price || (item.item_type === "restaurant" ? "50.000đ - 100.000đ" : "Miễn phí"),
          open_hours: dbInfo?.open_hours || "08:00",
          close_hours: dbInfo?.close_hours || "21:30",
          contact_phone: dbInfo?.contact_phone || null,
        };

        return {
          ...item,
          details: enrichedDetails,
        };
      }),
    }));

    return NextResponse.json({
      ...pyData,
      data: {
        ...itinerary,
        days: enrichedDays,
      },
    });
  } catch (error: any) {
    console.error("POST /api/recommender/itinerary/plan error:", error);
    return NextResponse.json(
      { error: error.message || "Lỗi khi lập lịch trình du lịch" },
      { status: 500 }
    );
  }
}
