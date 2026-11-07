import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const locRes = await db.execute({
      sql: "SELECT * FROM locations WHERE id = ? LIMIT 1",
      args: [id],
    });

    if (locRes.rows.length === 0) {
      return NextResponse.json(
        { error: "Không tìm thấy địa điểm này trong hệ thống" },
        { status: 404 }
      );
    }

    const row = locRes.rows[0];

    // Fetch top 30 reviews for this location
    const revRes = await db.execute({
      sql: `
        SELECT * FROM location_reviews
        WHERE location_id = ?
        ORDER BY date DESC, created_at DESC
        LIMIT 30
      `,
      args: [id],
    });

    let gallery: string[] = [];
    try {
      if (row.gallery) {
        gallery = typeof row.gallery === "string" ? JSON.parse(row.gallery) : (row.gallery as any);
      }
    } catch {
      gallery = [];
    }

    const location = {
      id: String(row.id),
      name: String(row.name),
      original_name: row.original_name ? String(row.original_name) : null,
      url: row.url ? String(row.url) : null,
      description: row.description ? String(row.description) : null,
      location_type: String(row.location_type || "attraction"),
      open_hours: row.open_hours ? String(row.open_hours) : null,
      close_hours: row.close_hours ? String(row.close_hours) : null,
      address: row.address ? String(row.address) : null,
      city: row.city ? String(row.city) : null,
      latitude: row.latitude !== null ? Number(row.latitude) : null,
      longitude: row.longitude !== null ? Number(row.longitude) : null,
      image_url: row.image_url ? String(row.image_url) : null,
      gallery,
      ticket_price: row.ticket_price ? String(row.ticket_price) : null,
      contact_phone: row.contact_phone ? String(row.contact_phone) : null,
      website: row.website ? String(row.website) : null,
      status: String(row.status || "active"),
      rating_avg: Number(row.rating_avg || 0),
      review_count: Number(row.review_count || 0),
      created_at: String(row.created_at || ""),
      updated_at: String(row.updated_at || ""),
      reviews: revRes.rows.map((r: any) => ({
        id: String(r.id),
        location_id: String(r.location_id),
        author: r.author ? String(r.author) : null,
        country: r.country ? String(r.country) : null,
        contributions: r.contributions ? String(r.contributions) : null,
        group_type: r.group_type ? String(r.group_type) : null,
        rating: Number(r.rating || 5),
        date: r.date ? String(r.date) : null,
        title: r.title ? String(r.title) : null,
        content: r.content ? String(r.content) : null,
        created_at: String(r.created_at || ""),
      })),
    };

    return NextResponse.json({
      success: true,
      data: location,
    });
  } catch (error: any) {
    console.error("GET /api/locations/[id] error:", error);
    return NextResponse.json(
      { error: error.message || "Lỗi khi lấy thông tin địa điểm" },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    const {
      name,
      description,
      location_type,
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
      status,
    } = body;

    const check = await db.execute({
      sql: "SELECT id FROM locations WHERE id = ? LIMIT 1",
      args: [id],
    });

    if (check.rows.length === 0) {
      return NextResponse.json(
        { error: "Địa điểm không tồn tại để cập nhật" },
        { status: 404 }
      );
    }

    const galleryJson = gallery !== undefined ? (typeof gallery === "string" ? gallery : JSON.stringify(gallery)) : undefined;

    await db.execute({
      sql: `
        UPDATE locations
        SET 
          name = COALESCE(?, name),
          description = COALESCE(?, description),
          location_type = COALESCE(?, location_type),
          open_hours = COALESCE(?, open_hours),
          close_hours = COALESCE(?, close_hours),
          address = COALESCE(?, address),
          city = COALESCE(?, city),
          latitude = COALESCE(?, latitude),
          longitude = COALESCE(?, longitude),
          image_url = COALESCE(?, image_url),
          gallery = COALESCE(?, gallery),
          ticket_price = COALESCE(?, ticket_price),
          contact_phone = COALESCE(?, contact_phone),
          website = COALESCE(?, website),
          status = COALESCE(?, status),
          updated_at = datetime('now')
        WHERE id = ?
      `,
      args: [
        name !== undefined ? name.trim() : null,
        description !== undefined ? description.trim() : null,
        location_type !== undefined ? location_type : null,
        open_hours !== undefined ? open_hours : null,
        close_hours !== undefined ? close_hours : null,
        address !== undefined ? address : null,
        city !== undefined ? city : null,
        latitude !== undefined && latitude !== null ? Number(latitude) : null,
        longitude !== undefined && longitude !== null ? Number(longitude) : null,
        image_url !== undefined ? image_url : null,
        galleryJson !== undefined ? galleryJson : null,
        ticket_price !== undefined ? ticket_price : null,
        contact_phone !== undefined ? contact_phone : null,
        website !== undefined ? website : null,
        status !== undefined ? status : null,
        id,
      ],
    });

    const updatedRes = await db.execute({
      sql: "SELECT * FROM locations WHERE id = ? LIMIT 1",
      args: [id],
    });

    return NextResponse.json({
      success: true,
      message: "Cập nhật địa điểm thành công!",
      data: updatedRes.rows[0],
    });
  } catch (error: any) {
    console.error("PUT /api/locations/[id] error:", error);
    return NextResponse.json(
      { error: error.message || "Lỗi khi cập nhật địa điểm" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const check = await db.execute({
      sql: "SELECT id, name FROM locations WHERE id = ? LIMIT 1",
      args: [id],
    });

    if (check.rows.length === 0) {
      return NextResponse.json(
        { error: "Địa điểm không tồn tại" },
        { status: 404 }
      );
    }

    // Delete reviews first, then location
    await db.execute({
      sql: "DELETE FROM location_reviews WHERE location_id = ?",
      args: [id],
    });

    await db.execute({
      sql: "DELETE FROM locations WHERE id = ?",
      args: [id],
    });

    return NextResponse.json({
      success: true,
      message: `Đã xóa địa điểm '${check.rows[0].name}' thành công.`,
    });
  } catch (error: any) {
    console.error("DELETE /api/locations/[id] error:", error);
    return NextResponse.json(
      { error: error.message || "Lỗi khi xóa địa điểm" },
      { status: 500 }
    );
  }
}
