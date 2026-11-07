import { NextResponse } from "next/server";

const RECOMMENDER_API_URL = process.env.RECOMMENDER_API_URL || "http://127.0.0.1:8000";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const searchParams = url.searchParams.toString();
    const endpoint = `${RECOMMENDER_API_URL}/api/itinerary/prompts/generate${searchParams ? `?${searchParams}` : ""}`;

    const pyRes = await fetch(endpoint, { cache: "no-store" });
    if (!pyRes.ok) {
      const err = await pyRes.json().catch(() => ({}));
      return NextResponse.json({ error: err.detail || "Lỗi khi sinh mô tả mẫu" }, { status: pyRes.status });
    }

    const data = await pyRes.json();
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Lỗi kết nối máy chủ gợi ý" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const pyRes = await fetch(`${RECOMMENDER_API_URL}/api/itinerary/prompts/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!pyRes.ok) {
      const err = await pyRes.json().catch(() => ({}));
      return NextResponse.json({ error: err.detail || "Lỗi khi sinh mô tả mẫu" }, { status: pyRes.status });
    }

    const data = await pyRes.json();
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Lỗi kết nối máy chủ gợi ý" }, { status: 500 });
  }
}
