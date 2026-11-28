export interface RuleSummaryItem {
  id: string;
  group: string;
  title: string;
  n: number;
  hard: number;
  soft: number;
  optional: number;
  hard_pct: number;
  soft_pct: number;
  optional_pct: number;
  decision: "HARD" | "SOFT" | "OPTIONAL";
}

export interface ThresholdStat {
  n: number;
  avg: number | null;
  median: number | null;
  min: number | null;
  max: number | null;
}

export interface PoiCalibrationSummary {
  location_id: string;
  location_name: string;
  city: string;
  system_default_duration_minutes: number;
  n: number;
  expert_avg_minutes: number | null;
  expert_median_minutes: number | null;
  delta_minutes: number;
  best_time_counts: Record<string, number>;
  notes: string[];
}

export interface CaseEvaluationSummary {
  case_id: string;
  title: string;
  city: string;
  n: number;
  overall_avg: number;
  rubric_avgs: Record<string, number>;
  issue_counts: Record<string, number>;
  swaps: Array<{
    from_location_name: string;
    to_location_name: string;
    reason: string;
    respondent_label: string;
  }>;
  comments: Array<{
    respondent_label: string;
    comment: string;
  }>;
}

export interface SurveyAnalytics {
  total_responses: number;
  by_role: Record<string, number>;
  by_mode: Record<string, number>;
  by_experience: Record<string, number>;
  by_region: Record<string, number>;
  by_segment: Record<string, number>;
  date_range: { min: string | null; max: string | null };
  hard_rule_count: number;
  soft_rule_count: number;
  optional_rule_count: number;
  rules_summary: RuleSummaryItem[];
  avg_weights: {
    w_match: number;
    w_route: number;
    w_time: number;
    w_budget: number;
    w_diversity: number;
  };
  avg_swap_weights: {
    swap_theme: number;
    swap_proximity: number;
    swap_budget_time: number;
  };
  thresholds_summary: {
    start_time_counts: Record<string, number>;
    attr_relaxed: ThresholdStat;
    attr_moderate: ThresholdStat;
    attr_packed: ThresholdStat;
    meal_breakfast: ThresholdStat;
    meal_lunch: ThresholdStat;
    meal_cafe: ThresholdStat;
    meal_dinner: ThresholdStat;
    nearby_restaurant_radius_km: ThresholdStat;
    far_attraction_threshold_km: ThresholdStat;
    transit_5km_urban_minutes: ThresholdStat;
    transit_15km_suburban_minutes: ThresholdStat;
    derived_urban_speed_kmh: ThresholdStat;
    derived_suburban_speed_kmh: ThresholdStat;
    budget_low: ThresholdStat;
    budget_mid: ThresholdStat;
  };
  poi_calibration_summary: PoiCalibrationSummary[];
  cases_summary: CaseEvaluationSummary[];
  missing_rules_notes: Array<{ respondent_label: string; note: string }>;
}

export const ROLE_LABELS: Record<string, string> = {
  director_founder: "Giám đốc / Chủ DN",
  department_head: "Trưởng phòng",
  tour_operator: "Điều hành Tour",
  tour_sale: "Sale Tour",
  tour_guide: "Hướng dẫn viên",
  other: "Khác",
};

export const EXP_LABELS: Record<string, string> = {
  lt_1: "< 1 năm",
  "1_3": "1–3 năm",
  "3_5": "3–5 năm",
  gt_5: "> 5 năm",
};

export const MODE_LABELS: Record<string, string> = {
  busy: "Nhanh (~2p)",
  moderate: "Vừa (~4p)",
  free: "Đầy đủ (~6p)",
};

export const CASE_META: Record<string, { title: string; city: string }> = {
  case_1_hanoi_1d_culture: { title: "Case 1: Hà Nội 1 ngày – Văn hóa, Di sản & Ẩm thực", city: "Hanoi" },
  case_2_hanoi_2d_outskirts: { title: "Case 2: Hà Nội 2 ngày – Trung tâm & Làng nghề ngoại thành", city: "Hanoi" },
  case_3_ninhbinh_1d_nature: { title: "Case 3: Ninh Bình 1 ngày – Sinh thái Tràng An & Hang Múa", city: "Ninh Binh" },
};

export const RUBRIC_LABELS: Record<string, string> = {
  match_score: "Đúng nhu cầu",
  route_logic: "Đường đi hợp lý",
  time_pace: "Giờ giấc & nhịp độ",
  dining_budget: "Ăn uống & chi phí",
  sale_usability: "Dùng tư vấn ngay",
};

export const ISSUE_LABELS: Record<string, string> = {
  opening_hours: "Sai giờ mở cửa / ngày nghỉ",
  bad_routing: "Đường đi vòng vèo / điểm xa không hợp lý",
  pace_issue: "Lịch quá dày hoặc quá rảnh",
  meal_mismatch: "Ăn uống / tự mang đồ ăn chưa hợp lý",
  transit_underestimated: "Thời gian di chuyển hơi ít",
  budget_mismatch: "Chi phí chưa sát ngân sách",
};

export const RULE_METADATA: Array<{ id: string; group: string; title: string }> = [
  { id: "R01", group: "Nhóm A · Giờ giấc & Vận hành", title: "Tôn trọng giờ mở/đóng cửa, nghỉ trưa & ngày nghỉ cố định" },
  { id: "R02", group: "Nhóm A · Giờ giấc & Vận hành", title: "Giữ lịch trong khung giờ hợp lý (không quá sớm trước 07:30 / không quá muộn)" },
  { id: "R03", group: "Nhóm A · Giờ giấc & Vận hành", title: "Điểm tâm linh / trang nghiêm (Lăng Bác, Đền, Chùa) ưu tiên xếp buổi sáng" },
  { id: "R04", group: "Nhóm A · Giờ giấc & Vận hành", title: "Hoạt động phố đêm, chợ đêm, phố bia chỉ xếp sau 18:30" },
  { id: "R05", group: "Nhóm A · Giờ giấc & Vận hành", title: "Tránh leo núi / đi bộ ngoài trời tốn sức khung nắng gắt 11:30–14:30" },
  { id: "R06", group: "Nhóm B · Tuyến đường & Di chuyển", title: "Sắp xếp điểm theo tuyến 1 chiều hoặc vòng tròn khép kín, không chạy ngược đường" },
  { id: "R07", group: "Nhóm B · Tuyến đường & Di chuyển", title: "Điểm ngoại thành (>12–15 km) gom trọn 1 buổi hoặc 1 ngày, không xen kẽ nội đô" },
  { id: "R08", group: "Nhóm B · Tuyến đường & Di chuyển", title: "Không nối 2 điểm ngoại thành ở 2 hướng ngược nhau trong cùng 1 ngày" },
  { id: "R09", group: "Nhóm B · Tuyến đường & Di chuyển", title: "Tour 1 ngày nội đô không nên gài điểm ngoại thành quá xa (>30 km)" },
  { id: "R10", group: "Nhóm B · Tuyến đường & Di chuyển", title: "Tính đủ thời gian di chuyển thực tế và thời gian đệm lên/xuống xe" },
  { id: "R11", group: "Nhóm C · Ẩm thực & Nghỉ ngơi", title: "Bữa ăn đúng khung giờ sinh học (Sáng, Trưa, Tối)" },
  { id: "R12", group: "Nhóm C · Ẩm thực & Nghỉ ngơi", title: "Không lặp nhóm món ăn chính trong cùng 1 ngày" },
  { id: "R13", group: "Nhóm C · Ẩm thực & Nghỉ ngơi", title: "Quán ăn nằm thuận tuyến giữa điểm trước và điểm sau" },
  { id: "R14", group: "Nhóm C · Ẩm thực & Nghỉ ngơi", title: "Ưu tiên ăn tại trung tâm thay vì bắt khách tự mang đồ ăn" },
  { id: "R15", group: "Nhóm D · Trải nghiệm & Chi phí", title: "Không xếp 3 điểm cùng loại hình liên tiếp (vd: 3 bảo tàng/chùa liền nhau)" },
  { id: "R16", group: "Nhóm D · Trải nghiệm & Chi phí", title: "Xen kẽ điểm vận động nhiều với điểm nhẹ nhàng / nghỉ cà phê" },
  { id: "R17", group: "Nhóm D · Trải nghiệm & Chi phí", title: "Tổng chi phí vé + ăn uống bám sát gói ngân sách (±15%)" },
  { id: "R18", group: "Nhóm D · Trải nghiệm & Chi phí", title: "Tour từ 2 ngày trở lên không lặp lại điểm tham quan hay quán ăn đã đi" },
];

const toFiniteNum = (v: unknown): number | null =>
  typeof v === "number" && Number.isFinite(v) ? v : null;

function calcStat(values: number[], decimals = 1): ThresholdStat {
  if (!values.length) {
    return { n: 0, avg: null, median: null, min: null, max: null };
  }
  const sorted = [...values].sort((a, b) => a - b);
  const sum = sorted.reduce((a, b) => a + b, 0);
  const factor = Math.pow(10, decimals);
  const avg = Math.round((sum / sorted.length) * factor) / factor;
  const mid = Math.floor(sorted.length / 2);
  const medRaw = sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const median = Math.round(medRaw * factor) / factor;
  return {
    n: sorted.length,
    avg,
    median,
    min: sorted[0],
    max: sorted[sorted.length - 1],
  };
}

export interface NormalizedSurveyItem {
  id: string;
  survey_mode: string;
  respondent_name: string | null;
  respondent_role: string;
  years_experience: string;
  customer_segment: string | null;
  regions: string[];
  created_at: string;
  payload: any;
}

export function computeSurveyAnalytics(items: NormalizedSurveyItem[]): SurveyAnalytics {
  const byRole: Record<string, number> = {};
  const byMode: Record<string, number> = {};
  const byExperience: Record<string, number> = {};
  const byRegion: Record<string, number> = {};
  const bySegment: Record<string, number> = {};

  const timestamps: string[] = [];
  const ruleCounts: Record<string, { hard: number; soft: number; optional: number }> = {};
  for (const r of RULE_METADATA) {
    ruleCounts[r.id] = { hard: 0, soft: 0, optional: 0 };
  }

  const weightAcc = { w_match: 0, w_route: 0, w_time: 0, w_budget: 0, w_diversity: 0 };
  const weightCnt = { w_match: 0, w_route: 0, w_time: 0, w_budget: 0, w_diversity: 0 };
  const swapAcc = { swap_theme: 0, swap_proximity: 0, swap_budget_time: 0 };
  const swapCnt = { swap_theme: 0, swap_proximity: 0, swap_budget_time: 0 };

  const startTimeCounts: Record<string, number> = {};
  const thBuckets = {
    attr_relaxed: [] as number[],
    attr_moderate: [] as number[],
    attr_packed: [] as number[],
    meal_breakfast: [] as number[],
    meal_lunch: [] as number[],
    meal_cafe: [] as number[],
    meal_dinner: [] as number[],
    nearby_restaurant_radius_km: [] as number[],
    far_attraction_threshold_km: [] as number[],
    transit_5km_urban_minutes: [] as number[],
    transit_15km_suburban_minutes: [] as number[],
    derived_urban_speed_kmh: [] as number[],
    derived_suburban_speed_kmh: [] as number[],
    budget_low: [] as number[],
    budget_mid: [] as number[],
  };

  const poiMap: Record<
    string,
    {
      location_id: string;
      location_name: string;
      city: string;
      sys_def: number;
      durs: number[];
      best_time_counts: Record<string, number>;
      notes: string[];
    }
  > = {};

  const caseMap: Record<
    string,
    {
      case_id: string;
      n: number;
      rubrics: Record<string, number[]>;
      issues: Record<string, number>;
      swaps: Array<{ from_location_name: string; to_location_name: string; reason: string; respondent_label: string }>;
      comments: Array<{ respondent_label: string; comment: string }>;
    }
  > = {};

  const missingNotes: Array<{ respondent_label: string; note: string }> = [];

  for (const item of items) {
    byRole[item.respondent_role] = (byRole[item.respondent_role] || 0) + 1;
    byMode[item.survey_mode] = (byMode[item.survey_mode] || 0) + 1;
    if (item.years_experience) {
      byExperience[item.years_experience] = (byExperience[item.years_experience] || 0) + 1;
    }
    if (item.customer_segment) {
      bySegment[item.customer_segment] = (bySegment[item.customer_segment] || 0) + 1;
    }
    for (const reg of item.regions || []) {
      byRegion[reg] = (byRegion[reg] || 0) + 1;
    }
    if (item.created_at) timestamps.push(item.created_at);

    const roleLabel = ROLE_LABELS[item.respondent_role] || item.respondent_role;
    const respLabel = item.respondent_name ? `${item.respondent_name} (${roleLabel})` : `Ẩn danh (${roleLabel})`;
    const p = item.payload || {};

    for (const [rid, val] of Object.entries(p.rules_classification || {})) {
      if (!ruleCounts[rid]) ruleCounts[rid] = { hard: 0, soft: 0, optional: 0 };
      if (val === "hard" || val === "soft" || val === "optional") {
        ruleCounts[rid][val]++;
      }
    }

    const note = typeof p.missing_rules_note === "string" ? p.missing_rules_note.trim() : "";
    if (note) {
      missingNotes.push({ respondent_label: respLabel, note });
    }

    const w = p.weights?.itinerary_100 || {};
    for (const k of ["w_match", "w_route", "w_time", "w_budget", "w_diversity"] as const) {
      const val = toFiniteNum(w[k]);
      if (val !== null) {
        weightAcc[k] += val;
        weightCnt[k]++;
      }
    }
    const sw = p.weights?.swap_effectiveness_100 || {};
    for (const k of ["swap_theme", "swap_proximity", "swap_budget_time"] as const) {
      const val = toFiniteNum(sw[k]);
      if (val !== null) {
        swapAcc[k] += val;
        swapCnt[k]++;
      }
    }

    const th = p.quantitative_thresholds || {};
    if (th.standard_start_time) {
      const st = String(th.standard_start_time);
      startTimeCounts[st] = (startTimeCounts[st] || 0) + 1;
    }
    const apd = th.attractions_per_day || {};
    for (const k of ["relaxed", "moderate", "packed"] as const) {
      const val = toFiniteNum(apd[k]);
      if (val !== null) thBuckets[`attr_${k}`].push(val);
    }
    const md = th.meal_durations_minutes || {};
    for (const k of ["breakfast", "lunch", "cafe", "dinner"] as const) {
      const val = toFiniteNum(md[k]);
      if (val !== null) thBuckets[`meal_${k}`].push(val);
    }
    for (const k of [
      "nearby_restaurant_radius_km",
      "far_attraction_threshold_km",
      "transit_5km_urban_minutes",
      "transit_15km_suburban_minutes",
      "derived_urban_speed_kmh",
      "derived_suburban_speed_kmh",
    ] as const) {
      const val = toFiniteNum(th[k]);
      if (val !== null) thBuckets[k].push(val);
    }
    const bdg = th.max_daily_budget_vnd || {};
    const bLow = toFiniteNum(bdg.budget);
    const bMid = toFiniteNum(bdg.moderate);
    if (bLow !== null) thBuckets.budget_low.push(bLow);
    if (bMid !== null) thBuckets.budget_mid.push(bMid);

    for (const poi of p.poi_duration_calibration || []) {
      const pid = String(poi.location_id || "");
      if (!pid) continue;
      if (!poiMap[pid]) {
        poiMap[pid] = {
          location_id: pid,
          location_name: String(poi.location_name || pid),
          city: String(poi.city || ""),
          sys_def: Number(poi.system_default_duration_minutes || 60),
          durs: [],
          best_time_counts: {},
          notes: [],
        };
      }
      const dur = toFiniteNum(poi.expert_duration_minutes);
      if (dur !== null) poiMap[pid].durs.push(dur);
      const bt = String(poi.best_time_of_day || "");
      if (bt) poiMap[pid].best_time_counts[bt] = (poiMap[pid].best_time_counts[bt] || 0) + 1;
      const pNote = String(poi.opening_closing_note || "").trim();
      if (pNote && !poiMap[pid].notes.includes(pNote)) poiMap[pid].notes.push(pNote);
    }

    for (const ce of p.case_evaluations || []) {
      const cid = String(ce.case_id || "");
      if (!cid) continue;
      if (!caseMap[cid]) {
        caseMap[cid] = { case_id: cid, n: 0, rubrics: {}, issues: {}, swaps: [], comments: [] };
      }
      caseMap[cid].n++;
      for (const [rk, rv] of Object.entries(ce.rubric_scores || {})) {
        const val = toFiniteNum(rv);
        if (val !== null) {
          if (!caseMap[cid].rubrics[rk]) caseMap[cid].rubrics[rk] = [];
          caseMap[cid].rubrics[rk].push(val);
        }
      }
      for (const iss of ce.detected_issues || []) {
        const k = String(iss);
        caseMap[cid].issues[k] = (caseMap[cid].issues[k] || 0) + 1;
      }
      for (const s of ce.swap_suggestions || []) {
        caseMap[cid].swaps.push({
          from_location_name: String(s.from_location_name || ""),
          to_location_name: String(s.to_location_name || ""),
          reason: String(s.reason || ""),
          respondent_label: respLabel,
        });
      }
      const cmt = String(ce.general_comment || "").trim();
      if (cmt) {
        caseMap[cid].comments.push({ respondent_label: respLabel, comment: cmt });
      }
    }
  }

  const rulesSummary: RuleSummaryItem[] = RULE_METADATA.map((meta) => {
    const c = ruleCounts[meta.id] || { hard: 0, soft: 0, optional: 0 };
    const n = c.hard + c.soft + c.optional;
    const hardPct = n > 0 ? Math.round((c.hard / n) * 1000) / 10 : 0;
    const softPct = n > 0 ? Math.round((c.soft / n) * 1000) / 10 : 0;
    const optPct = n > 0 ? Math.round((c.optional / n) * 1000) / 10 : 0;
    const decision: "HARD" | "SOFT" | "OPTIONAL" =
      hardPct >= 65 ? "HARD" : hardPct + softPct >= 65 ? "SOFT" : "OPTIONAL";
    return {
      id: meta.id,
      group: meta.group,
      title: meta.title,
      n,
      hard: c.hard,
      soft: c.soft,
      optional: c.optional,
      hard_pct: hardPct,
      soft_pct: softPct,
      optional_pct: optPct,
      decision,
    };
  });

  const sortedTs = [...timestamps].sort();
  const poiCalibrationSummary: PoiCalibrationSummary[] = Object.values(poiMap)
    .map((p) => {
      const st = calcStat(p.durs, 1);
      const delta = st.avg !== null ? Math.round((st.avg - p.sys_def) * 10) / 10 : 0;
      return {
        location_id: p.location_id,
        location_name: p.location_name,
        city: p.city,
        system_default_duration_minutes: p.sys_def,
        n: st.n,
        expert_avg_minutes: st.avg,
        expert_median_minutes: st.median,
        delta_minutes: delta,
        best_time_counts: p.best_time_counts,
        notes: p.notes,
      };
    })
    .sort((a, b) => Math.abs(b.delta_minutes) - Math.abs(a.delta_minutes));

  const casesSummary: CaseEvaluationSummary[] = Object.keys(CASE_META)
    .filter((cid) => caseMap[cid])
    .map((cid) => {
      const c = caseMap[cid];
      const rubricAvgs: Record<string, number> = {};
      const allVals: number[] = [];
      for (const [rk, arr] of Object.entries(c.rubrics)) {
        if (arr.length) {
          rubricAvgs[rk] = Math.round((arr.reduce((a, b) => a + b, 0) / arr.length) * 100) / 100;
          allVals.push(...arr);
        }
      }
      const overall = allVals.length ? Math.round((allVals.reduce((a, b) => a + b, 0) / allVals.length) * 100) / 100 : 0;
      return {
        case_id: cid,
        title: CASE_META[cid].title,
        city: CASE_META[cid].city,
        n: c.n,
        overall_avg: overall,
        rubric_avgs: rubricAvgs,
        issue_counts: c.issues,
        swaps: c.swaps,
        comments: c.comments,
      };
    });

  return {
    total_responses: items.length,
    by_role: byRole,
    by_mode: byMode,
    by_experience: byExperience,
    by_region: byRegion,
    by_segment: bySegment,
    date_range: { min: sortedTs[0] || null, max: sortedTs[sortedTs.length - 1] || null },
    hard_rule_count: rulesSummary.filter((r) => r.decision === "HARD").length,
    soft_rule_count: rulesSummary.filter((r) => r.decision === "SOFT").length,
    optional_rule_count: rulesSummary.filter((r) => r.decision === "OPTIONAL").length,
    rules_summary: rulesSummary,
    avg_weights: {
      w_match: weightCnt.w_match > 0 ? Math.round((weightAcc.w_match / weightCnt.w_match) * 10) / 10 : 0,
      w_route: weightCnt.w_route > 0 ? Math.round((weightAcc.w_route / weightCnt.w_route) * 10) / 10 : 0,
      w_time: weightCnt.w_time > 0 ? Math.round((weightAcc.w_time / weightCnt.w_time) * 10) / 10 : 0,
      w_budget: weightCnt.w_budget > 0 ? Math.round((weightAcc.w_budget / weightCnt.w_budget) * 10) / 10 : 0,
      w_diversity: weightCnt.w_diversity > 0 ? Math.round((weightAcc.w_diversity / weightCnt.w_diversity) * 10) / 10 : 0,
    },
    avg_swap_weights: {
      swap_theme: swapCnt.swap_theme > 0 ? Math.round((swapAcc.swap_theme / swapCnt.swap_theme) * 10) / 10 : 0,
      swap_proximity: swapCnt.swap_proximity > 0 ? Math.round((swapAcc.swap_proximity / swapCnt.swap_proximity) * 10) / 10 : 0,
      swap_budget_time: swapCnt.swap_budget_time > 0 ? Math.round((swapAcc.swap_budget_time / swapCnt.swap_budget_time) * 10) / 10 : 0,
    },
    thresholds_summary: {
      start_time_counts: startTimeCounts,
      attr_relaxed: calcStat(thBuckets.attr_relaxed, 1),
      attr_moderate: calcStat(thBuckets.attr_moderate, 1),
      attr_packed: calcStat(thBuckets.attr_packed, 1),
      meal_breakfast: calcStat(thBuckets.meal_breakfast, 0),
      meal_lunch: calcStat(thBuckets.meal_lunch, 0),
      meal_cafe: calcStat(thBuckets.meal_cafe, 0),
      meal_dinner: calcStat(thBuckets.meal_dinner, 0),
      nearby_restaurant_radius_km: calcStat(thBuckets.nearby_restaurant_radius_km, 2),
      far_attraction_threshold_km: calcStat(thBuckets.far_attraction_threshold_km, 1),
      transit_5km_urban_minutes: calcStat(thBuckets.transit_5km_urban_minutes, 1),
      transit_15km_suburban_minutes: calcStat(thBuckets.transit_15km_suburban_minutes, 1),
      derived_urban_speed_kmh: calcStat(thBuckets.derived_urban_speed_kmh, 1),
      derived_suburban_speed_kmh: calcStat(thBuckets.derived_suburban_speed_kmh, 1),
      budget_low: calcStat(thBuckets.budget_low, 0),
      budget_mid: calcStat(thBuckets.budget_mid, 0),
    },
    poi_calibration_summary: poiCalibrationSummary,
    cases_summary: casesSummary,
    missing_rules_notes: missingNotes,
  };
}
