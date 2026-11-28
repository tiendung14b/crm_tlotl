"use client";

import React from "react";
import {
  SurveyAnalytics,
  ROLE_LABELS,
  MODE_LABELS,
  EXP_LABELS,
  RUBRIC_LABELS,
  ISSUE_LABELS,
} from "@/lib/survey-analytics";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  ShieldCheck,
  SlidersHorizontal,
  MapPin,
  Clock,
  Star,
  MessageSquareQuote,
  ArrowRightLeft,
} from "lucide-react";

const TIME_OF_DAY_LABELS: Record<string, string> = {
  morning: "Sáng",
  afternoon: "Chiều",
  evening: "Tối",
  flexible: "Linh hoạt",
};

const REGION_LABELS: Record<string, string> = {
  Hanoi: "Hà Nội",
  "Ninh Binh": "Ninh Bình",
  "Quang Ninh": "Quảng Ninh / Hạ Long",
  "Hai Phong": "Cát Bà / Hải Phòng",
};

function fmtVnd(val: number | null | undefined): string {
  if (val === null || val === undefined) return "-";
  return `${Math.round(val).toLocaleString("vi-VN")}đ`;
}

export function SurveyResultsDashboard({ analytics }: { analytics: SurveyAnalytics | null }) {
  if (!analytics || analytics.total_responses === 0) {
    return (
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-8 text-center text-sm text-zinc-500">
        Chưa có dữ liệu khảo sát để phân tích.
      </div>
    );
  }

  const ruleGroups = Array.from(new Set(analytics.rules_summary.map((r) => r.group)));
  const topStartTimes = Object.entries(analytics.thresholds_summary.start_time_counts)
    .sort((a, b) => b[1] - a[1]);

  const weightRows = [
    { label: "Đúng gu & sở thích khách", value: analytics.avg_weights.w_match, color: "bg-blue-600" },
    { label: "Đường đi ngắn, thuận tuyến", value: analytics.avg_weights.w_route, color: "bg-teal-600" },
    { label: "Phù hợp ngân sách", value: analytics.avg_weights.w_budget, color: "bg-amber-500" },
    { label: "Giờ giấc & nhịp độ hợp lý", value: analytics.avg_weights.w_time, color: "bg-indigo-600" },
    { label: "Đa dạng trải nghiệm, không lặp", value: analytics.avg_weights.w_diversity, color: "bg-rose-500" },
  ];

  const swapWeightRows = [
    { label: "Hợp chủ đề tour đang đi", value: analytics.avg_swap_weights.swap_theme, color: "bg-blue-600" },
    { label: "Gần tuyến đường hiện tại", value: analytics.avg_swap_weights.swap_proximity, color: "bg-teal-600" },
    { label: "Tương đương chi phí & thời lượng", value: analytics.avg_swap_weights.swap_budget_time, color: "bg-amber-500" },
  ];

  const th = analytics.thresholds_summary;

  return (
    <div className="space-y-6">
      {/* 1. Overview KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-zinc-500 mb-1">
            <span>Mẫu khảo sát hợp lệ</span>
            <Users className="h-4 w-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            {analytics.total_responses} chuyên gia
          </div>
          <div className="flex flex-wrap gap-1 mt-2">
            {Object.entries(analytics.by_role).map(([k, v]) => (
              <Badge key={k} variant="secondary" className="text-[11px]">
                {ROLE_LABELS[k] || k}: {v}
              </Badge>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-zinc-500 mb-1">
            <span>Kết quả chốt bộ quy tắc</span>
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            {analytics.hard_rule_count} Hard &middot; {analytics.soft_rule_count} Soft
          </div>
          <div className="text-xs text-zinc-500 mt-2">
            Ngưỡng đồng thuận &ge; 65% chọn &ldquo;Bắt buộc&rdquo; &rarr; Hard Constraint
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-zinc-500 mb-1">
            <span>Chế độ &amp; Kinh nghiệm</span>
            <Clock className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="flex flex-wrap gap-1 mt-1.5">
            {Object.entries(analytics.by_mode).map(([k, v]) => (
              <Badge key={k} variant="outline" className="text-[11px]">
                {MODE_LABELS[k] || k}: {v}
              </Badge>
            ))}
          </div>
          <div className="flex flex-wrap gap-1 mt-2">
            {Object.entries(analytics.by_experience).map(([k, v]) => (
              <span key={k} className="text-[11px] text-zinc-500 bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded">
                {EXP_LABELS[k] || k}: <strong>{v}</strong>
              </span>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-zinc-500 mb-1">
            <span>Tuyến điểm &amp; Thời gian thu</span>
            <MapPin className="h-4 w-4 text-teal-600" />
          </div>
          <div className="flex flex-wrap gap-1 mt-1.5">
            {Object.entries(analytics.by_region).map(([k, v]) => (
              <Badge key={k} variant="secondary" className="text-[11px]">
                {REGION_LABELS[k] || k}: {v}
              </Badge>
            ))}
          </div>
          {analytics.date_range.min && analytics.date_range.max && (
            <div className="text-[11px] text-zinc-500 mt-2">
              {new Date(analytics.date_range.min).toLocaleDateString("vi-VN")} &rarr;{" "}
              {new Date(analytics.date_range.max).toLocaleDateString("vi-VN")}
            </div>
          )}
        </div>
      </div>

      {/* 2. Weights + Quantitative Thresholds */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 space-y-5">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-blue-600" />
                Trọng số chấm điểm lịch trình (100 điểm)
              </h3>
              <span className="text-xs text-zinc-500">Trung bình cộng chuyên gia</span>
            </div>
            <div className="space-y-3">
              {weightRows.map((row) => (
                <div key={row.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-zinc-700 dark:text-zinc-300">{row.label}</span>
                    <strong className="text-zinc-900 dark:text-zinc-100">{row.value}%</strong>
                  </div>
                  <div className="h-2.5 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div className={`h-full ${row.color} rounded-full`} style={{ width: `${Math.min(100, row.value)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold text-xs uppercase tracking-wide text-zinc-500 flex items-center gap-1.5">
                <ArrowRightLeft className="h-3.5 w-3.5 text-teal-600" />
                Trọng số đổi điểm thay thế (Swap Effectiveness)
              </h4>
            </div>
            <div className="space-y-2.5">
              {swapWeightRows.map((row) => (
                <div key={row.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-zinc-700 dark:text-zinc-300">{row.label}</span>
                    <strong>{row.value}%</strong>
                  </div>
                  <div className="h-2 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div className={`h-full ${row.color} rounded-full`} style={{ width: `${Math.min(100, row.value)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Thresholds Card */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5">
          <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
            <Clock className="h-4 w-4 text-teal-600" />
            Thông số vận hành chuẩn hóa từ khảo sát
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/70 dark:border-zinc-800">
              <div className="text-zinc-500">Giờ đón sáng phổ biến</div>
              <div className="font-bold text-base text-zinc-900 dark:text-zinc-100 mt-0.5">
                {topStartTimes[0]?.[0] || "08:00"}
              </div>
              <div className="text-[11px] text-zinc-500 mt-0.5">
                {topStartTimes.map(([t, c]) => `${t} (${c})`).join(" · ")}
              </div>
            </div>

            <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/70 dark:border-zinc-800">
              <div className="text-zinc-500">Số điểm tham quan / ngày</div>
              <div className="font-bold text-sm text-zinc-900 dark:text-zinc-100 mt-1">
                Thư thả {th.attr_relaxed.avg ?? 3} &middot; Vừa {th.attr_moderate.avg ?? 4} &middot; Dày {th.attr_packed.avg ?? 5}
              </div>
              <div className="text-[11px] text-zinc-500 mt-0.5">Trung vị: 3 / 4 / 5 điểm</div>
            </div>

            <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/70 dark:border-zinc-800">
              <div className="text-zinc-500">Di chuyển 5km nội đô</div>
              <div className="font-bold text-base text-zinc-900 dark:text-zinc-100 mt-0.5">
                {th.transit_5km_urban_minutes.avg ?? 22.5} phút
              </div>
              <div className="text-[11px] text-zinc-500 mt-0.5">
                Tốc độ quy đổi: ~{th.derived_urban_speed_kmh.avg ?? 13.5} km/h
              </div>
            </div>

            <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/70 dark:border-zinc-800">
              <div className="text-zinc-500">Di chuyển 15km ngoại thành</div>
              <div className="font-bold text-base text-zinc-900 dark:text-zinc-100 mt-0.5">
                {th.transit_15km_suburban_minutes.avg ?? 38.1} phút
              </div>
              <div className="text-[11px] text-zinc-500 mt-0.5">
                Tốc độ quy đổi: ~{th.derived_suburban_speed_kmh.avg ?? 23.7} km/h
              </div>
            </div>

            <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/70 dark:border-zinc-800">
              <div className="text-zinc-500">Bán kính quán ăn &amp; Ngưỡng đi xa</div>
              <div className="font-bold text-sm text-zinc-900 dark:text-zinc-100 mt-1">
                Quán &le; {th.nearby_restaurant_radius_km.avg ?? 3.25} km &middot; Xa &ge; {th.far_attraction_threshold_km.avg ?? 12} km
              </div>
              <div className="text-[11px] text-zinc-500 mt-0.5">
                Hệ thống trước: 4.5 km / 6.5 km
              </div>
            </div>

            <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/70 dark:border-zinc-800">
              <div className="text-zinc-500">Thời lượng bữa ăn (Sáng/Trưa/Cà phê/Tối)</div>
              <div className="font-bold text-sm text-zinc-900 dark:text-zinc-100 mt-1">
                {th.meal_breakfast.median ?? 45}p / {th.meal_lunch.median ?? 75}p / {th.meal_cafe.median ?? 45}p / {th.meal_dinner.median ?? 90}p
              </div>
              <div className="text-[11px] text-zinc-500 mt-0.5">
                Trần gói ngày: {fmtVnd(th.budget_low.avg)} / {fmtVnd(th.budget_mid.avg)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. 18 Rules Consensus Table & Stacked Bars */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="font-semibold text-sm">Mức độ đồng thuận 18 quy tắc lập lịch (R01–R18)</h3>
            <p className="text-xs text-zinc-500">
              Phân loại thành <strong>Hard Constraint</strong> (&ge;65% Bắt buộc) và <strong>Soft Penalty</strong>.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-blue-600" /> Bắt buộc (Hard)</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-amber-400" /> Nên có (Soft)</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-zinc-300 dark:bg-zinc-700" /> Không cần</span>
          </div>
        </div>

        <div className="space-y-5">
          {ruleGroups.map((grp) => (
            <div key={grp}>
              <div className="text-xs font-bold uppercase tracking-wide text-blue-700 dark:text-blue-400 mb-2">
                {grp}
              </div>
              <div className="space-y-2.5">
                {analytics.rules_summary
                  .filter((r) => r.group === grp)
                  .map((r) => (
                    <div key={r.id} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center text-xs py-1.5 border-b border-zinc-100 dark:border-zinc-800/80 last:border-0">
                      <div className="md:col-span-6 text-zinc-800 dark:text-zinc-200">
                        <strong className="font-mono text-zinc-900 dark:text-white">{r.id}.</strong> {r.title}
                      </div>
                      <div className="md:col-span-4 flex items-center gap-2">
                        <div className="flex-1 h-3 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden flex">
                          {r.hard_pct > 0 && (
                            <div className="bg-blue-600 h-full" style={{ width: `${r.hard_pct}%` }} title={`Hard: ${r.hard}/${r.n}`} />
                          )}
                          {r.soft_pct > 0 && (
                            <div className="bg-amber-400 h-full" style={{ width: `${r.soft_pct}%` }} title={`Soft: ${r.soft}/${r.n}`} />
                          )}
                          {r.optional_pct > 0 && (
                            <div className="bg-zinc-300 dark:bg-zinc-600 h-full" style={{ width: `${r.optional_pct}%` }} title={`Optional: ${r.optional}/${r.n}`} />
                          )}
                        </div>
                        <span className="w-16 text-right font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
                          {r.hard}/{r.n} ({r.hard_pct}%)
                        </span>
                      </div>
                      <div className="md:col-span-2 md:text-right">
                        <Badge
                          className={
                            r.decision === "HARD"
                              ? "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300"
                              : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300"
                          }
                          variant="outline"
                        >
                          {r.decision === "HARD" ? "Hard Rule" : "Soft Rule"}
                        </Badge>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. POI Calibration Table */}
      {analytics.poi_calibration_summary.length > 0 && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-zinc-200 dark:border-zinc-800">
            <h3 className="font-semibold text-sm">Hiệu chỉnh thời lượng &amp; khung giờ tham quan tại {analytics.poi_calibration_summary.length} điểm tiêu biểu</h3>
            <p className="text-xs text-zinc-500">So sánh thời lượng mặc định hệ thống vs trung bình/trung vị đề xuất từ chuyên gia</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-zinc-50 dark:bg-zinc-950/60 text-zinc-500 border-b border-zinc-200 dark:border-zinc-800">
                <tr>
                  <th className="px-4 py-2.5">Địa điểm</th>
                  <th className="px-4 py-2.5 text-center">Mặc định cũ</th>
                  <th className="px-4 py-2.5 text-center">Chuyên gia TB (Trung vị)</th>
                  <th className="px-4 py-2.5 text-center">Chênh lệch</th>
                  <th className="px-4 py-2.5">Buổi đẹp nhất</th>
                  <th className="px-4 py-2.5">Lưu ý vận hành</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {analytics.poi_calibration_summary.map((p) => {
                  const bestSorted = Object.entries(p.best_time_counts).sort((a, b) => b[1] - a[1]);
                  return (
                    <tr key={p.location_id} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40">
                      <td className="px-4 py-2.5 font-medium text-zinc-900 dark:text-zinc-100">
                        {p.location_name}
                        <span className="block text-[11px] text-zinc-400 font-normal">{p.city} (n={p.n})</span>
                      </td>
                      <td className="px-4 py-2.5 text-center font-mono">{p.system_default_duration_minutes}p</td>
                      <td className="px-4 py-2.5 text-center font-mono font-semibold text-blue-700 dark:text-blue-400">
                        {p.expert_avg_minutes ?? "-"}p ({p.expert_median_minutes ?? "-"}p)
                      </td>
                      <td className="px-4 py-2.5 text-center font-mono">
                        {p.delta_minutes > 0 ? (
                          <span className="text-emerald-600 font-semibold">+{p.delta_minutes}p</span>
                        ) : p.delta_minutes < 0 ? (
                          <span className="text-amber-600 font-semibold">{p.delta_minutes}p</span>
                        ) : (
                          <span className="text-zinc-400">0p</span>
                        )}
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex flex-wrap gap-1">
                          {bestSorted.map(([k, cnt]) => (
                            <Badge key={k} variant="secondary" className="text-[10px]">
                              {TIME_OF_DAY_LABELS[k] || k}: {cnt}
                            </Badge>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-zinc-600 dark:text-zinc-400 max-w-xs">
                        {p.notes.length ? p.notes.slice(0, 2).join("; ") : "-"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. Sample Cases Evaluation */}
      {analytics.cases_summary.length > 0 && (
        <div className="space-y-4">
          <h3 className="font-semibold text-sm flex items-center gap-2">
            <Star className="h-4 w-4 text-amber-500" />
            Đánh giá chi tiết 3 lịch trình mẫu (thang điểm 1–5)
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {analytics.cases_summary.map((c) => {
              const sortedIssues = Object.entries(c.issue_counts).sort((a, b) => b[1] - a[1]);
              return (
                <div key={c.case_id} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-semibold text-xs text-zinc-900 dark:text-zinc-100">{c.title}</div>
                        <div className="text-[11px] text-zinc-500">{c.n} chuyên gia chấm</div>
                      </div>
                      <Badge className="bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 shrink-0" variant="outline">
                        {c.overall_avg} / 5.0
                      </Badge>
                    </div>

                    <div className="space-y-1.5">
                      {Object.entries(RUBRIC_LABELS).map(([rk, rLabel]) => {
                        const score = c.rubric_avgs[rk] ?? 0;
                        return (
                          <div key={rk} className="space-y-0.5 text-[11px]">
                            <div className="flex justify-between">
                              <span className="text-zinc-600 dark:text-zinc-400">{rLabel}</span>
                              <strong>{score}/5</strong>
                            </div>
                            <div className="h-1.5 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                              <div className="h-full bg-amber-500 rounded-full" style={{ width: `${(score / 5) * 100}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {sortedIssues.length > 0 && (
                      <div>
                        <div className="text-[11px] font-semibold text-zinc-500 mb-1">Lỗi phổ biến được chỉ ra:</div>
                        <div className="flex flex-wrap gap-1">
                          {sortedIssues.map(([ik, cnt]) => (
                            <span key={ik} className="text-[10px] px-2 py-0.5 rounded-full bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 border border-red-200/60 dark:border-red-900/60">
                              {ISSUE_LABELS[ik] || ik} ({cnt})
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {c.swaps.length > 0 && (
                      <div className="text-[11px] bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/70 dark:border-blue-900 rounded-lg p-2.5 space-y-1">
                        <div className="font-semibold text-blue-800 dark:text-blue-300">Đề xuất đổi điểm ({c.swaps.length}):</div>
                        {c.swaps.slice(0, 2).map((sw, idx) => (
                          <div key={idx} className="text-zinc-700 dark:text-zinc-300">
                            <strong>{sw.from_location_name}</strong> &rarr; <strong>{sw.to_location_name}</strong>
                            {sw.reason ? <span className="block text-[10px] text-zinc-500">{sw.reason}</span> : null}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {c.comments.length > 0 && (
                    <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 space-y-1.5">
                      <div className="text-[11px] font-semibold text-zinc-500">Góp ý nổi bật:</div>
                      {c.comments.slice(0, 2).map((cm, idx) => (
                        <div key={idx} className="text-[11px] text-zinc-600 dark:text-zinc-400">
                          <span className="font-medium text-zinc-800 dark:text-zinc-200">{cm.respondent_label}:</span>{" "}
                          {cm.comment}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 6. Qualitative Missing Rules */}
      {analytics.missing_rules_notes.length > 0 && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5">
          <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
            <MessageSquareQuote className="h-4 w-4 text-blue-600" />
            Tổng hợp góp ý bổ sung quy tắc nghiệp vụ từ chuyên gia
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {analytics.missing_rules_notes.map((item, idx) => (
              <div key={idx} className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/70 dark:border-zinc-800 text-xs">
                <div className="font-semibold text-zinc-900 dark:text-zinc-100 mb-1">{item.respondent_label}</div>
                <div className="text-zinc-600 dark:text-zinc-400 leading-relaxed">{item.note}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
