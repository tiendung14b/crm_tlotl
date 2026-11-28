import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ensureSurveyTable } from "@/lib/db/schema";
import { computeSurveyAnalytics } from "@/lib/survey-analytics";

export async function GET() {
  try {
    await ensureSurveyTable();

    const res = await db.execute(`
      SELECT id, survey_version, respondent_name, respondent_role, years_experience,
             customer_segment, regions, payload_json, created_at
      FROM survey_responses
      ORDER BY created_at DESC
    `);

    const items = res.rows.map((row: any) => {
      let parsedPayload: any = null;
      try {
        parsedPayload = JSON.parse(String(row.payload_json || "{}"));
      } catch {
        parsedPayload = null;
      }
      let regions: string[] = [];
      try {
        regions = JSON.parse(String(row.regions || "[]"));
      } catch {
        regions = [];
      }
      return {
        id: String(row.id),
        survey_mode: String(parsedPayload?.survey_meta?.survey_mode || "free"),
        respondent_name: row.respondent_name ? String(row.respondent_name) : null,
        respondent_role: String(row.respondent_role || ""),
        years_experience: String(row.years_experience || ""),
        customer_segment: row.customer_segment ? String(row.customer_segment) : null,
        regions,
        created_at: String(row.created_at || ""),
        payload: parsedPayload,
      };
    });

    const analytics = computeSurveyAnalytics(items);
    return NextResponse.json({
      success: true,
      analytics,
    });
  } catch (error: any) {
    console.error("GET /api/survey/results error:", error);
    return NextResponse.json(
      { error: error?.message || "Lỗi khi tổng hợp kết quả khảo sát." },
      { status: 500 }
    );
  }
}
