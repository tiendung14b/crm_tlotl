import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getCloudinaryConfig } from "@/lib/cloudinary";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json(
        { error: "Từ chối truy cập: Chỉ Admin mới có quyền xem cấu hình hệ thống" },
        { status: 403 }
      );
    }

    const config = await getCloudinaryConfig();
    return NextResponse.json({ settings: config });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json(
        { error: "Từ chối truy cập: Chỉ Admin mới có quyền chỉnh sửa cấu hình hệ thống" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { cloudName, apiKey, apiSecret, folder = "komoberi_crm" } = body;

    if (!cloudName || !apiKey || !apiSecret) {
      return NextResponse.json(
        { error: "Vui lòng nhập đầy đủ Cloud Name, API Key và API Secret" },
        { status: 400 }
      );
    }

    const settingsToSave = [
      { key: "cloudinary_cloud_name", value: cloudName.trim() },
      { key: "cloudinary_api_key", value: apiKey.trim() },
      { key: "cloudinary_api_secret", value: apiSecret.trim() },
      { key: "cloudinary_folder", value: folder.trim() || "komoberi_crm" },
    ];

    for (const s of settingsToSave) {
      await db.execute({
        sql: `
          INSERT INTO system_settings (key, value, updated_at)
          VALUES (?, ?, datetime('now'))
          ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
        `,
        args: [s.key, s.value],
      });
    }

    return NextResponse.json({
      success: true,
      message: "Cấu hình Cloudinary đã được cập nhật thành công!",
      settings: { cloudName, apiKey, apiSecret, folder },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
