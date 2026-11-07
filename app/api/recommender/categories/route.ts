import { NextResponse } from "next/server";

const RECOMMENDER_API_URL = process.env.RECOMMENDER_API_URL || "http://localhost:8000";

export async function GET() {
  try {
    const res = await fetch(`${RECOMMENDER_API_URL}/api/categories`, {
      next: { revalidate: 300 }, // Cache 5 mins
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: "Không thể lấy danh mục từ Recommender Service" },
        { status: res.status }
      );
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error("GET /api/recommender/categories error:", error);
    return NextResponse.json(
      { error: error.message || "Lỗi khi lấy danh mục thuộc tính gợi ý" },
      { status: 500 }
    );
  }
}
