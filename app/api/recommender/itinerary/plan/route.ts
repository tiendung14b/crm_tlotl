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

    // Collect all location IDs across all days, all options, alternatives, and pools
    const allLocationIds: string[] = [];
    const addLocId = (id?: string) => {
      if (
        id &&
        !id.startsWith("bring-own-food") &&
        !id.startsWith("transit-") &&
        !allLocationIds.includes(id)
      ) {
        allLocationIds.push(id);
      }
    };

    const collectFromDays = (daysArr: any[]) => {
      for (const day of daysArr || []) {
        for (const item of day.schedule_items || []) {
          addLocId(item.details?.location_id);
          for (const alt of item.alternatives || []) {
            addLocId(alt.location_id);
          }
        }
      }
    };

    collectFromDays(itinerary.days);
    for (const opt of itinerary.itinerary_options || []) {
      collectFromDays(opt.days);
    }
    for (const poolItem of itinerary.recommended_attractions_pool || []) {
      addLocId(poolItem.location_id);
    }
    for (const poolItem of itinerary.recommended_restaurants_pool || []) {
      addLocId(poolItem.location_id);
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

    const enrichPoolItem = (poolItem: any, isRestaurant: boolean) => {
      const dbInfo = poolItem.location_id ? dbEnrichmentMap[poolItem.location_id] : null;
      const defaultImage = isRestaurant
        ? "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800"
        : "https://images.unsplash.com/photo-1528127269322-539801943592?w=800";
      return {
        ...poolItem,
        location_name: dbInfo?.db_name || poolItem.location_name,
        city: dbInfo?.city || poolItem.city || itinerary.city,
        address: dbInfo?.address || poolItem.address,
        latitude: dbInfo?.latitude ?? poolItem.latitude ?? null,
        longitude: dbInfo?.longitude ?? poolItem.longitude ?? null,
        image_url: dbInfo?.image_url || poolItem.image_url || defaultImage,
        ticket_price: poolItem.price_range || dbInfo?.ticket_price || (isRestaurant ? "50.000đ - 150.000đ" : "Miễn phí"),
        open_hours: dbInfo?.open_hours || poolItem.open_hours || "08:00",
        close_hours: dbInfo?.close_hours || poolItem.close_hours || "21:30",
      };
    };

    const enrichDaysArray = (daysArr: any[]) =>
      (daysArr || []).map((day: any) => ({
        ...day,
        schedule_items: (day.schedule_items || []).map((item: any) => {
          if (item.item_type === "transit") {
            return item;
          }
          const locId = item.details?.location_id;
          const isSelfFood = Boolean(item.bring_own_food && locId?.startsWith("bring-own-food"));
          const dbInfo = locId && !isSelfFood ? dbEnrichmentMap[locId] : null;
          const isRestaurant = item.item_type === "restaurant";

          const defaultImage = isSelfFood
            ? "https://images.unsplash.com/photo-1526470498-9ae73c665de8?w=800"
            : isRestaurant
            ? "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800"
            : "https://images.unsplash.com/photo-1528127269322-539801943592?w=800";

          const enrichedDetails = {
            ...item.details,
            location_name: dbInfo?.db_name || item.details?.location_name,
            city: dbInfo?.city || item.details?.city || itinerary.city,
            address: dbInfo?.address || item.details?.address,
            latitude: dbInfo?.latitude ?? item.details?.latitude ?? null,
            longitude: dbInfo?.longitude ?? item.details?.longitude ?? null,
            image_url: dbInfo?.image_url || defaultImage,
            gallery: dbInfo?.gallery && dbInfo.gallery.length > 0 ? dbInfo.gallery : [dbInfo?.image_url || defaultImage],
            ticket_price: item.price_range || item.details?.price_range || dbInfo?.ticket_price || (isRestaurant ? "50.000đ - 150.000đ" : "Miễn phí"),
            open_hours: dbInfo?.open_hours || "08:00",
            close_hours: dbInfo?.close_hours || "21:30",
            contact_phone: dbInfo?.contact_phone || null,
          };

          const enrichedAlts = Array.isArray(item.alternatives)
            ? item.alternatives.map((alt: any) => enrichPoolItem(alt, isRestaurant))
            : [];

          return {
            ...item,
            details: enrichedDetails,
            alternatives: enrichedAlts,
          };
        }),
      }));

    const enrichedDays = enrichDaysArray(itinerary.days);
    const enrichedOptions = Array.isArray(itinerary.itinerary_options)
      ? itinerary.itinerary_options.map((opt: any) => ({
          ...opt,
          days: enrichDaysArray(opt.days),
        }))
      : [];

    const enrichedAttractionsPool = Array.isArray(itinerary.recommended_attractions_pool)
      ? itinerary.recommended_attractions_pool.map((p: any) => enrichPoolItem(p, false))
      : [];
    const enrichedRestaurantsPool = Array.isArray(itinerary.recommended_restaurants_pool)
      ? itinerary.recommended_restaurants_pool.map((p: any) => enrichPoolItem(p, true))
      : [];

    return NextResponse.json({
      ...pyData,
      data: {
        ...itinerary,
        days: enrichedDays,
        itinerary_options: enrichedOptions,
        recommended_attractions_pool: enrichedAttractionsPool,
        recommended_restaurants_pool: enrichedRestaurantsPool,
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
