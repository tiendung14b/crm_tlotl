import { NextResponse } from "next/server";
import { uploadImage } from "@/lib/cloudinary";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Yêu cầu đăng nhập để tải ảnh" }, { status: 401 });
    }

    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file") as File | null;
      const folder = (formData.get("folder") as string) || "tasks";

      if (!file) {
        return NextResponse.json({ error: "Không tìm thấy file tải lên" }, { status: 400 });
      }

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const base64 = `data:${file.type};base64,${buffer.toString("base64")}`;

      const uploaded = await uploadImage(base64, folder);
      return NextResponse.json({ success: true, ...uploaded });
    } else {
      const body = await req.json();
      const { image, folder = "tasks" } = body;

      if (!image) {
        return NextResponse.json({ error: "Thiếu dữ liệu ảnh" }, { status: 400 });
      }

      const uploaded = await uploadImage(image, folder);
      return NextResponse.json({ success: true, ...uploaded });
    }
  } catch (error: any) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: error.message || "Tải ảnh lên Cloudinary thất bại" },
      { status: 500 }
    );
  }
}
