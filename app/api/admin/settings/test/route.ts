import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { testCloudinaryConnection } from "@/lib/cloudinary";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json(
        { error: "Từ chối truy cập: Chỉ Admin mới có quyền kiểm tra kết nối" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { cloudName, apiKey, apiSecret } = body;

    const result = await testCloudinaryConnection({
      cloudName: cloudName?.trim(),
      apiKey: apiKey?.trim(),
      apiSecret: apiSecret?.trim(),
    });

    return NextResponse.json({
      success: true,
      message: "Kết nối Cloudinary thành công!",
      details: result,
    });
  } catch (error: any) {
    console.error("Test connection error:", error);
    return NextResponse.json(
      { error: `Kiểm tra kết nối thất bại: ${error.message || "Thông tin không chính xác"}` },
      { status: 400 }
    );
  }
}
