import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ensureSurveyTable } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { computeSurveyAnalytics } from "@/lib/survey-analytics";

const MAX_PAYLOAD_BYTES = 250 * 1024;

function csvEsc(val: unknown): string {
  return `"${String(val ?? "").replace(/"/g, '""')}"`;
}

export async function POST(req: Request) {
  try {
    const rawText = await req.text();
    if (!rawText || Buffer.byteLength(rawText, "utf8") > MAX_PAYLOAD_BYTES) {
      return NextResponse.json(
        { error: "Dữ liệu khảo sát rỗng hoặc vượt quá giới hạn 250KB." },
        { status: 400 }
      );
    }

    let payload: any;
    try {
      payload = JSON.parse(rawText);
    } catch {
      return NextResponse.json({ error: "Định dạng JSON không hợp lệ." }, { status: 400 });
    }

    const ep = payload?.expert_profile;
    if (!ep?.role || !ep?.years_experience || !Array.isArray(ep?.regions) || ep.regions.length === 0) {
      return NextResponse.json(
        { error: "Thiếu thông tin chuyên gia bắt buộc (vai trò, kinh nghiệm, tuyến điểm)." },
        { status: 400 }
      );
    }

    if (!payload?.rules_classification || typeof payload.rules_classification !== "object") {
      return NextResponse.json({ error: "Thiếu dữ liệu phân loại quy tắc." }, { status: 400 });
    }

    const itSum = Number(payload?.weights?.itinerary_100?.sum);
    const swSumRaw = payload?.weights?.swap_effectiveness_100?.sum;
    const swSumValid = swSumRaw === null || swSumRaw === undefined || Number(swSumRaw) === 100;
    if (itSum !== 100 || !swSumValid) {
      return NextResponse.json(
        { error: "Tổng điểm phân bổ ưu tiên phải bằng đúng 100 cho mỗi nhóm." },
        { status: 400 }
      );
    }

    if (!Array.isArray(payload?.case_evaluations) || payload.case_evaluations.length === 0) {
      return NextResponse.json({ error: "Thiếu dữ liệu đánh giá lịch trình mẫu." }, { status: 400 });
    }

    await ensureSurveyTable();

    const id = `srv_${crypto.randomUUID()}`;
    const surveyVersion = String(payload?.survey_meta?.survey_version || "2.0");
    const respondentName = ep.name ? String(ep.name).trim() : null;
    const respondentRole = String(ep.role);
    const yearsExperience = String(ep.years_experience);
    const customerSegment = ep.customer_segment ? String(ep.customer_segment) : null;
    const regionsJson = JSON.stringify(ep.regions);
    const userAgent = req.headers.get("user-agent") || null;
    const submittedAt = new Date().toISOString();

    await db.execute({
      sql: `
        INSERT INTO survey_responses (
          id, survey_version, respondent_name, respondent_role,
          years_experience, customer_segment, regions, payload_json,
          user_agent, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      args: [
        id,
        surveyVersion,
        respondentName,
        respondentRole,
        yearsExperience,
        customerSegment,
        regionsJson,
        JSON.stringify(payload),
        userAgent,
        submittedAt,
      ],
    });

    return NextResponse.json(
      {
        success: true,
        id,
        submitted_at: submittedAt,
        message: "Đã lưu kết quả khảo sát thành công!",
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("POST /api/survey error:", error);
    return NextResponse.json(
      { error: error?.message || "Lỗi máy chủ khi lưu khảo sát." },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Vui lòng đăng nhập để xem kết quả khảo sát." },
        { status: 401 }
      );
    }

    await ensureSurveyTable();

    const { searchParams } = new URL(req.url);
    const exportType = searchParams.get("export");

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
        survey_version: String(row.survey_version || "2.0"),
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

    if (exportType === "json") {
      return new NextResponse(JSON.stringify(items, null, 2), {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Content-Disposition": `attachment; filename="survey_responses_all.json"`,
        },
      });
    }

    if (exportType === "csv") {
      const csvRows: string[][] = [
        ["response_id", "created_at", "respondent_name", "role", "years_experience", "regions", "section", "key_or_id", "sub_key", "value"],
      ];
      for (const item of items) {
        const p = item.payload || {};
        const base = [
          item.id,
          item.created_at,
          item.respondent_name || "",
          item.respondent_role,
          item.years_experience,
          item.regions.join("|"),
        ];
        Object.entries(p.rules_classification || {}).forEach(([k, v]) => {
          if (v !== null && v !== undefined) {
            csvRows.push([...base, "rule", k, "classification", String(v)]);
          }
        });
        const th = p.quantitative_thresholds || {};
        csvRows.push([...base, "threshold", "standard_start_time", "", String(th.standard_start_time ?? "")]);
        csvRows.push([...base, "threshold", "nearby_restaurant_radius_km", "", String(th.nearby_restaurant_radius_km ?? "")]);
        csvRows.push([...base, "threshold", "far_attraction_threshold_km", "", String(th.far_attraction_threshold_km ?? "")]);
        csvRows.push([...base, "threshold", "transit_5km_urban_minutes", "", String(th.transit_5km_urban_minutes ?? "")]);
        if (th.transit_15km_suburban_minutes != null) {
          csvRows.push([...base, "threshold", "transit_15km_suburban_minutes", "", String(th.transit_15km_suburban_minutes)]);
        }
        Object.entries(p.weights?.itinerary_100 || {}).forEach(([k, v]) => {
          if (v !== null && v !== undefined) {
            csvRows.push([...base, "weight_itinerary", k, "", String(v)]);
          }
        });
        Object.entries(p.weights?.swap_effectiveness_100 || {}).forEach(([k, v]) => {
          if (v !== null && v !== undefined) {
            csvRows.push([...base, "weight_swap", k, "", String(v)]);
          }
        });
        (p.poi_duration_calibration || []).forEach((poi: any) => {
          csvRows.push([...base, "poi_calibration", String(poi.location_id), "duration_minutes", String(poi.expert_duration_minutes ?? "")]);
          csvRows.push([...base, "poi_calibration", String(poi.location_id), "best_time_of_day", String(poi.best_time_of_day ?? "")]);
        });
        (p.case_evaluations || []).forEach((ce: any) => {
          Object.entries(ce.rubric_scores || {}).forEach(([k, v]) => {
            csvRows.push([...base, "case_rubric", String(ce.case_id), k, String(v ?? "")]);
          });
          csvRows.push([...base, "case_issues", String(ce.case_id), "issues", (ce.detected_issues || []).join("|")]);
          csvRows.push([...base, "case_swaps", String(ce.case_id), "json", JSON.stringify(ce.swap_suggestions || [])]);
        });
      }
      const csvString = "\uFEFF" + csvRows.map((r) => r.map(csvEsc).join(",")).join("\r\n");
      return new NextResponse(csvString, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="survey_responses_all.csv"`,
        },
      });
    }

    // Aggregate summary statistics
    const toFiniteNum = (v: unknown): number | null =>
      typeof v === "number" && Number.isFinite(v) ? v : null;

    const byRole: Record<string, number> = {};
    const byMode: Record<string, number> = {};
    const weightAcc = { w_match: 0, w_route: 0, w_time: 0, w_budget: 0, w_diversity: 0 };
    const weightCounts = { w_match: 0, w_route: 0, w_time: 0, w_budget: 0, w_diversity: 0 };
    const ruleStats: Record<string, { hard: number; soft: number; optional: number }> = {};
    const caseAcc: Record<string, { sum: number; count: number }> = {};

    for (const item of items) {
      byRole[item.respondent_role] = (byRole[item.respondent_role] || 0) + 1;
      byMode[item.survey_mode] = (byMode[item.survey_mode] || 0) + 1;
      const p = item.payload || {};
      const w = p.weights?.itinerary_100 || {};
      for (const k of ["w_match", "w_route", "w_time", "w_budget", "w_diversity"] as const) {
        const val = toFiniteNum(w[k]);
        if (val !== null) {
          weightAcc[k] += val;
          weightCounts[k]++;
        }
      }

      for (const [rid, val] of Object.entries(p.rules_classification || {})) {
        if (!ruleStats[rid]) ruleStats[rid] = { hard: 0, soft: 0, optional: 0 };
        if (val === "hard" || val === "soft" || val === "optional") {
          ruleStats[rid][val]++;
        }
      }

      for (const ce of p.case_evaluations || []) {
        const scores = Object.values(ce.rubric_scores || {}).filter((x): x is number => typeof x === "number");
        if (scores.length > 0) {
          if (!caseAcc[ce.case_id]) caseAcc[ce.case_id] = { sum: 0, count: 0 };
          caseAcc[ce.case_id].sum += scores.reduce((a, b) => a + b, 0) / scores.length;
          caseAcc[ce.case_id].count++;
        }
      }
    }

    const total = items.length;
    const avgWeights = {
      w_match: weightCounts.w_match > 0 ? Math.round((weightAcc.w_match / weightCounts.w_match) * 10) / 10 : 0,
      w_route: weightCounts.w_route > 0 ? Math.round((weightAcc.w_route / weightCounts.w_route) * 10) / 10 : 0,
      w_time: weightCounts.w_time > 0 ? Math.round((weightAcc.w_time / weightCounts.w_time) * 10) / 10 : 0,
      w_budget: weightCounts.w_budget > 0 ? Math.round((weightAcc.w_budget / weightCounts.w_budget) * 10) / 10 : 0,
      w_diversity: weightCounts.w_diversity > 0 ? Math.round((weightAcc.w_diversity / weightCounts.w_diversity) * 10) / 10 : 0,
    };

    const caseAvgScores: Record<string, number> = {};
    for (const [cid, acc] of Object.entries(caseAcc)) {
      caseAvgScores[cid] = Math.round((acc.sum / acc.count) * 100) / 100;
    }

    const analytics = computeSurveyAnalytics(items);

    return NextResponse.json({
      success: true,
      stats: {
        total_responses: total,
        by_role: byRole,
        by_mode: byMode,
        avg_weights: avgWeights,
        rule_stats: ruleStats,
        case_avg_scores: caseAvgScores,
      },
      analytics,
      data: items,
    });
  } catch (error: any) {
    console.error("GET /api/survey error:", error);
    return NextResponse.json(
      { error: error?.message || "Lỗi khi tải dữ liệu khảo sát." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Chưa đăng nhập." }, { status: 401 });
    }
    if (user.role !== "admin" && user.role !== "manager") {
      return NextResponse.json(
        { error: "Chỉ Quản trị viên hoặc Quản lý mới có quyền xóa phản hồi." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Thiếu tham số id." }, { status: 400 });
    }

    await ensureSurveyTable();
    await db.execute({
      sql: "DELETE FROM survey_responses WHERE id = ?",
      args: [id],
    });

    return NextResponse.json({ success: true, deleted_id: id });
  } catch (error: any) {
    console.error("DELETE /api/survey error:", error);
    return NextResponse.json(
      { error: error?.message || "Lỗi khi xóa phản hồi." },
      { status: 500 }
    );
  }
}
