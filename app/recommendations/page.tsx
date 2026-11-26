"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Header } from "@/components/Header";
import { LocationDetailModal } from "@/components/locations/LocationDetailModal";
import { ItineraryRouteMap } from "@/components/itinerary/ItineraryRouteMap";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Sparkles,
  MapPin,
  Star,
  Clock,
  CheckCircle2,
  Loader2,
  Copy,
  Info,
  Lightbulb,
  Eye,
  RefreshCw,
  Wallet,
  Navigation,
  AlertTriangle,
  Search,
  X,
  Check,
  Backpack,
  Layers,
  TrendingUp,
} from "lucide-react";
import {
  CityType,
  BudgetType,
  InspirationPrompt,
  ScheduleItem,
  LocationDetail,
} from "@/types/itinerary";
import { useItinerary } from "@/lib/hooks/useItinerary";

function formatVnd(amount?: number): string {
  if (!amount || amount <= 0) return "Miễn phí";
  return `${amount.toLocaleString("vi-VN")}đ`;
}

function calcHaversineKm(
  lat1?: number,
  lon1?: number,
  lat2?: number,
  lon2?: number
): number | undefined {
  if (
    lat1 === undefined ||
    lon1 === undefined ||
    lat2 === undefined ||
    lon2 === undefined ||
    (lat1 === 0 && lon1 === 0) ||
    (lat2 === 0 && lon2 === 0)
  ) {
    return undefined;
  }
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371.0;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 1.25 * 10) / 10;
}

export default function RecommendationsPage() {
  const {
    itinerary,
    loading,
    promptLoading,
    error,
    setError,
    generateRandomPrompt,
    planItinerary,
    selectItineraryOption,
    replaceScheduleItem,
  } = useItinerary();

  // Form Inputs
  const [description, setDescription] = useState("");
  const [selectedCity, setSelectedCity] = useState<CityType | "all">("Hanoi");
  const [durationDays, setDurationDays] = useState<number>(1);
  const [selectedBudget, setSelectedBudget] = useState<BudgetType>("auto");
  const [activeDayTab, setActiveDayTab] = useState<number>(1);
  const [copied, setCopied] = useState(false);

  // Detail Modal
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [detailLocationId, setDetailLocationId] = useState<string | null>(null);

  // Sale Swap Place Modal State
  const [swapTarget, setSwapTarget] = useState<{
    dayNumber: number;
    item: ScheduleItem;
  } | null>(null);
  const [swapSearch, setSwapSearch] = useState("");
  const [swapNotice, setSwapNotice] = useState<string | null>(null);

  // Initial plan load
  useEffect(() => {
    const initialText =
      "A relaxing day exploring Hanoi Old Quarter, historical landmarks and cultural museums, traditional pho for breakfast and egg coffee in the afternoon";
    setDescription(initialText);
    planItinerary({
      description: initialText,
      city: "Hanoi",
      days: 1,
      pace: "moderate",
      budget: "auto",
    });
  }, [planItinerary]);

  // Handle Quick Random Prompt Generator
  const handleRandomPrompt = async () => {
    const prompt: InspirationPrompt | null = await generateRandomPrompt(
      selectedCity === "all" ? undefined : selectedCity,
      undefined,
      durationDays
    );

    if (prompt) {
      setDescription(prompt.description);
      if (prompt.recommended_city) {
        setSelectedCity(prompt.recommended_city);
      }
      if (prompt.recommended_duration_days) {
        setDurationDays(Math.min(2, Math.max(1, prompt.recommended_duration_days)));
      }
      if (prompt.recommended_budget) {
        setSelectedBudget(prompt.recommended_budget);
      }
    }
  };

  // Submit Plan
  const handlePlan = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!description.trim()) {
      setError("Vui lòng nhập mong muốn của bạn về chuyến đi.");
      return;
    }
    setActiveDayTab(1);
    planItinerary({
      description,
      city: selectedCity,
      days: Math.min(2, Math.max(1, durationDays)),
      pace: "moderate",
      budget: selectedBudget,
    });
  };

  // Copy Itinerary Text
  const handleCopyItinerary = () => {
    if (!itinerary) return;
    let text = `🌟 ${itinerary.title} (${itinerary.duration_days} Ngày tại ${itinerary.city})\n`;
    if (itinerary.budget_summary) {
      text += `💰 Ngân sách dự kiến: ~${formatVnd(itinerary.budget_summary.total_estimated_cost_vnd)}/người (${itinerary.budget_summary.budget_label})\n`;
    }
    text += `\n`;

    itinerary.days.forEach((day) => {
      text += `📅 ${day.day_title} (Tổng di chuyển: ~${day.total_distance_km || 0} km)\n`;
      day.schedule_items.forEach((item) => {
        const foodFlag =
          item.bring_own_food || item.no_nearby_restaurant
            ? " [🎒 LƯU Ý: KHÁCH TỰ MANG ĐỒ ĂN NHẸ]"
            : "";
        text += ` • [${item.time_slot}] ${item.title}${foodFlag} - ${item.activity_suggestion}\n`;
        if (item.details?.address) {
          text += `   📍 Địa chỉ: ${item.details.address}\n`;
        }
      });
      text += "\n";
    });

    if (itinerary.practical_tips?.length > 0) {
      text += `💡 LƯU Ý HỮU ÍCH:\n`;
      itinerary.practical_tips.forEach((tip) => {
        text += ` - ${tip}\n`;
      });
    }

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  // Danh sách ứng viên thay thế cho Modal điều chỉnh của Sale (kèm tính toán độ hiệu quả)
  const swapCandidates = useMemo(() => {
    if (!swapTarget || !itinerary) return [];
    const { dayNumber, item } = swapTarget;
    const isFood = item.item_type === "restaurant";
    const baseAlts = item.alternatives || [];
    const pool = isFood
      ? itinerary.recommended_restaurants_pool || []
      : itinerary.recommended_attractions_pool || [];

    // Tìm chặng trước & chặng sau để đo khoảng cách thực tế nếu ứng viên từ pool chưa có effectiveness_score
    const activeDay = itinerary.days.find((d) => d.day_number === dayNumber);
    const nonTransitStops = (activeDay?.schedule_items || []).filter(
      (s) => s.item_type !== "transit" && !s.details?.location_id?.startsWith("bring-own-food")
    );
    const stopIdx = nonTransitStops.findIndex((s) => s.order === item.order);
    const prevStop = stopIdx > 0 ? nonTransitStops[stopIdx - 1] : undefined;
    const nextStop =
      stopIdx >= 0 && stopIdx < nonTransitStops.length - 1
        ? nonTransitStops[stopIdx + 1]
        : undefined;

    const scheduledIds = new Set<string>();
    itinerary.days.forEach((d) =>
      d.schedule_items.forEach((s) => {
        if (s.details?.location_id) scheduledIds.add(s.details.location_id);
      })
    );

    const enrichCandidate = (cand: LocationDetail): LocationDetail => {
      const distPrev =
        cand.distance_from_prev_km !== undefined
          ? cand.distance_from_prev_km
          : calcHaversineKm(
              prevStop?.details?.latitude,
              prevStop?.details?.longitude,
              cand.latitude,
              cand.longitude
            ) ?? 1.8;

      const distNext = calcHaversineKm(
        cand.latitude,
        cand.longitude,
        nextStop?.details?.latitude,
        nextStop?.details?.longitude
      );

      const curPrev = item.distance_from_prev_km ?? 1.8;
      const curNext = calcHaversineKm(
        item.details?.latitude,
        item.details?.longitude,
        nextStop?.details?.latitude,
        nextStop?.details?.longitude
      );

      const candDetour = distPrev + (distNext ?? 0);
      const curDetour = curPrev + (curNext ?? 0);
      const deltaKm =
        cand.delta_distance_km !== undefined
          ? cand.delta_distance_km
          : Math.round((candDetour - curDetour) * 10) / 10;

      const themeScore =
        cand.theme_relevance_score ??
        cand.match_percentage ??
        Math.min(98, Math.max(68, Math.round((cand.similarity_score || 0.78) * 100)));

      const proxScore =
        cand.proximity_efficiency ??
        Math.round(Math.max(25, Math.min(99, 100 - distPrev * 6.0)) * 10) / 10;

      const isInSched = scheduledIds.has(cand.location_id);
      const dupPenalty = isInSched ? 8 : 0;
      const effScore =
        cand.effectiveness_score ??
        Math.round(
          Math.max(35, Math.min(99, themeScore * 0.48 + proxScore * 0.37 + 88 * 0.15 - dupPenalty)) *
            10
        ) / 10;

      let effBadge = cand.effectiveness_badge;
      if (!effBadge) {
        if (effScore >= 86) effBadge = "🌟 Rất hiệu quả (Tối ưu nhất)";
        else if (effScore >= 76) effBadge = "✅ Hiệu quả cao";
        else if (effScore >= 65) effBadge = "👍 Phù hợp thay thế";
        else effBadge = "⚠️ Cần cân nhắc quãng đường";
      }

      let effReason = cand.effectiveness_reason;
      if (!effReason) {
        const parts: string[] = [];
        if (deltaKm < -0.3) parts.push(`Rút ngắn lộ trình ${Math.abs(deltaKm).toFixed(1)} km`);
        else if (Math.abs(deltaKm) <= 1.2)
          parts.push(`Cùng cụm tuyến đường (cách ${distPrev.toFixed(1)} km)`);
        else parts.push(`Đi thêm +${deltaKm.toFixed(1)} km`);
        parts.push(`Độ khớp chủ đề tour ${Math.round(themeScore)}%`);
        effReason = parts.join(" • ");
      }

      return {
        ...cand,
        distance_from_prev_km: distPrev,
        delta_distance_km: deltaKm,
        theme_relevance_score: themeScore,
        proximity_efficiency: proxScore,
        effectiveness_score: effScore,
        effectiveness_badge: effBadge,
        effectiveness_reason: effReason,
        is_in_schedule: isInSched,
      };
    };

    const mergedMap = new Map<string, LocationDetail>();
    for (const alt of baseAlts) {
      if (alt.location_id && alt.location_id !== item.details?.location_id) {
        mergedMap.set(alt.location_id, enrichCandidate(alt));
      }
    }
    for (const p of pool) {
      if (
        p.location_id &&
        p.location_id !== item.details?.location_id &&
        !mergedMap.has(p.location_id)
      ) {
        mergedMap.set(p.location_id, enrichCandidate(p));
      }
    }

    let list = Array.from(mergedMap.values()).sort((a, b) => {
      if (Boolean(a.is_in_schedule) !== Boolean(b.is_in_schedule)) {
        return a.is_in_schedule ? 1 : -1;
      }
      return (b.effectiveness_score || 0) - (a.effectiveness_score || 0);
    });

    list = list.map((loc, idx) => ({
      ...loc,
      is_best_replacement: idx === 0 && !loc.is_in_schedule,
    }));

    if (swapSearch.trim()) {
      const q = swapSearch.trim().toLowerCase();
      list = list.filter(
        (loc) =>
          (loc.location_name || "").toLowerCase().includes(q) ||
          (loc.address || "").toLowerCase().includes(q) ||
          (loc.top_signature_dishes || []).some((d) => d.toLowerCase().includes(q)) ||
          (loc.top_activities || []).some((a) => a.toLowerCase().includes(q))
      );
    }
    return list;
  }, [swapTarget, itinerary, swapSearch]);

  const handleSelectAlternative = (altLoc: LocationDetail) => {
    if (!swapTarget) return;
    replaceScheduleItem(swapTarget.dayNumber, swapTarget.item.order, altLoc);
    setSwapNotice(
      `Đã đổi khung giờ [${swapTarget.item.time_slot}] sang "${altLoc.location_name}"`
    );
    setSwapTarget(null);
    setSwapSearch("");
    setTimeout(() => setSwapNotice(null), 3500);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-16">
      <Header />

      <main className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 space-y-5">
        {/* ========================================================= */}
        {/* KHUNG NHẬP MONG MUỐN & BỘ ĐIỀU KHIỂN (GỌN GÀNG, DỄ DÙNG) */}
        {/* ========================================================= */}
        <section className="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap justify-between items-center gap-3 mb-3">
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span>Lên Lịch Trình Tour &amp; Ẩm Thực</span>
            </h1>

            {/* Nút sinh ý tưởng ngẫu nhiên */}
            <button
              type="button"
              onClick={handleRandomPrompt}
              disabled={promptLoading}
              className="text-xs px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 rounded-xl hover:bg-indigo-100 dark:hover:bg-indigo-900/60 flex items-center gap-1.5 transition font-semibold border border-indigo-200/60 dark:border-indigo-800/60 disabled:opacity-50 cursor-pointer"
            >
              {promptLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />
              ) : (
                <span>🎲</span>
              )}
              <span>Gợi ý mẫu</span>
            </button>
          </div>

          <form onSubmit={handlePlan} className="space-y-3">
            {/* Ô nhập mô tả */}
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="Nhập mong muốn của khách (ví dụ: Đi Hà Nội 2 ngày khám phá phố cổ và làng nghề ngoại thành, ngân sách tiêu chuẩn)..."
              className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-800 dark:text-slate-100 dark:bg-slate-800/80 text-sm leading-relaxed resize-none"
            />

            {/* Thanh điều khiển ngang: Thành phố + Số ngày + Ngân sách + Nút Submit */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[280px]">
                {/* Thành phố */}
                <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/80 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Thành phố
                  </span>
                  <select
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value as any)}
                    className="bg-transparent text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer"
                  >
                    <option value="Hanoi">Hà Nội</option>
                    <option value="Ninh Binh">Ninh Bình</option>
                    <option value="Quang Ninh">Quảng Ninh</option>
                    <option value="Hai Phong">Hải Phòng</option>
                    <option value="all">Tự động</option>
                  </select>
                </div>

                {/* Số ngày */}
                <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/80 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Thời lượng
                  </span>
                  <select
                    value={durationDays}
                    onChange={(e) => setDurationDays(Number(e.target.value))}
                    className="bg-transparent text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer"
                  >
                    <option value={1}>1 Ngày (Nội thành)</option>
                    <option value={2}>2 Ngày (Mở rộng đi xa)</option>
                  </select>
                </div>

                {/* Ngân sách */}
                <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/80 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Ngân sách
                  </span>
                  <select
                    value={selectedBudget}
                    onChange={(e) => setSelectedBudget(e.target.value as BudgetType)}
                    className="bg-transparent text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer"
                  >
                    <option value="auto">Tự động theo mô tả</option>
                    <option value="budget">Tiết kiệm (&lt; 500k)</option>
                    <option value="moderate">Tiêu chuẩn (500k - 1.5tr)</option>
                    <option value="luxury">Cao cấp (&gt; 1.5tr)</option>
                  </select>
                </div>
              </div>

              {/* Nút Tạo Lịch Trình */}
              <button
                type="submit"
                disabled={loading || !description.trim()}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition shadow-md shadow-indigo-500/20 disabled:opacity-50 text-xs sm:text-sm flex items-center gap-2 cursor-pointer ml-auto"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Đang Tạo...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Tạo Lịch Trình</span>
                  </>
                )}
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 text-xs flex items-center gap-2">
                <Info className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </form>
        </section>

        {/* Thông báo khi Sale vừa đổi địa điểm thành công */}
        {swapNotice && (
          <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs sm:text-sm font-medium flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{swapNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setSwapNotice(null)}
              className="text-emerald-600 hover:text-emerald-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ========================================================= */}
        {/* GIAO DIỆN KẾT QUẢ LỊCH TRÌNH */}
        {/* ========================================================= */}
        {itinerary && (
          <section className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-6 shadow-sm border border-slate-200 dark:border-slate-800 space-y-5">
            {/* Header Lịch Trình & Nút Thao Tác Nhanh */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  {itinerary.title}
                </h2>
                <div className="flex flex-wrap items-center gap-2 mt-1.5">
                  <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200/50 dark:border-indigo-800/50">
                    📍 {itinerary.city}
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    📅 {itinerary.duration_days} Ngày
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    🏛️ {itinerary.total_attractions} điểm tham quan
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200/50 dark:border-amber-800/50">
                    🍜 {itinerary.total_restaurants} điểm ẩm thực
                  </span>
                </div>
              </div>

              {/* Nút sao chép lịch trình */}
              <Button
                onClick={handleCopyItinerary}
                variant="outline"
                size="sm"
                className="rounded-xl border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5 self-start sm:self-auto h-9 cursor-pointer"
              >
                {copied ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span className="text-emerald-600 font-bold">Đã sao chép!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-slate-500" />
                    <span>Sao chép lịch trình</span>
                  </>
                )}
              </Button>
            </div>

            {/* ===================================================== */}
            {/* SO SÁNH 3 PHƯƠNG ÁN LỊCH TRÌNH CHO SALE (THẺ BẤM NHANH) */}
            {/* ===================================================== */}
            {itinerary.itinerary_options && itinerary.itinerary_options.length > 1 && (
              <div className="space-y-2.5">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                    3 Phương Án Lịch Trình Đề Xuất
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {itinerary.itinerary_options.map((opt) => {
                    const isSelected =
                      (itinerary.option_id || "option-1") === opt.option_id;
                    const metrics = opt.comparison_metrics;
                    return (
                      <div
                        key={opt.option_id}
                        onClick={() => {
                          selectItineraryOption(opt.option_id);
                          setActiveDayTab(1);
                        }}
                        className={`cursor-pointer rounded-xl p-3.5 border transition flex flex-col justify-between gap-2.5 ${
                          isSelected
                            ? "bg-indigo-50/70 dark:bg-indigo-950/60 border-indigo-500 ring-2 ring-indigo-500/20 shadow-sm"
                            : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-300"
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span
                              className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                                isSelected
                                  ? "bg-indigo-600 text-white"
                                  : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                              }`}
                            >
                              {opt.strategy_badge}
                            </span>
                            {metrics && (
                              <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                <TrendingUp className="w-3.5 h-3.5" />
                                {metrics.overall_effectiveness_score}% hiệu quả
                              </span>
                            )}
                          </div>

                          <div className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                            {opt.title}
                          </div>
                        </div>

                        {metrics && (
                          <div className="space-y-1 pt-2 border-t border-slate-200/70 dark:border-slate-800 text-[11px]">
                            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                              <span>📍 Tổng di chuyển:</span>
                              <span className="font-bold text-slate-900 dark:text-white">
                                {metrics.total_distance_km} km
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                              <span>🎯 Khớp tour / Lộ trình:</span>
                              <span className="font-bold text-indigo-600 dark:text-indigo-400">
                                {metrics.avg_match_score}% / {metrics.route_efficiency_score}%
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                              <span>💰 Dự kiến:</span>
                              <span className="font-bold text-slate-900 dark:text-white">
                                ~{formatVnd(metrics.total_estimated_cost_vnd)}
                              </span>
                            </div>
                          </div>
                        )}

                        {/* Nút chỉ báo trạng thái */}
                        <div
                          className={`w-full py-1.5 px-3 rounded-lg text-xs font-bold text-center flex items-center justify-center gap-1.5 transition ${
                            isSelected
                              ? "bg-indigo-600 text-white"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                          }`}
                        >
                          {isSelected ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Đang chọn</span>
                            </>
                          ) : (
                            <span>Chọn phương án này</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Thanh tóm tắt Ngân sách & Khoảng cách & Cảnh báo tự mang đồ ăn */}
            {itinerary.budget_summary && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-indigo-600 text-white shrink-0">
                    <Wallet className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase text-indigo-600 dark:text-indigo-400">
                      Chi phí ước tính / người
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                      ~{formatVnd(itinerary.budget_summary.total_estimated_cost_vnd)}{" "}
                      <span className="text-[11px] font-normal text-slate-500">
                        ({formatVnd(itinerary.budget_summary.daily_average_cost_vnd)}/ngày)
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50 flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-emerald-600 text-white shrink-0">
                    <Navigation className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-400">
                      Quãng đường di chuyển
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                      {itinerary.days
                        .map((d) => `Ngày ${d.day_number}: ${d.total_distance_km ?? 0} km`)
                        .join(" • ")}
                    </div>
                  </div>
                </div>

                <div
                  className={`p-3 rounded-xl border flex items-center gap-3 ${
                    itinerary.requires_bring_own_food
                      ? "bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800"
                      : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700"
                  }`}
                >
                  <div
                    className={`p-2 rounded-lg text-white shrink-0 ${
                      itinerary.requires_bring_own_food ? "bg-amber-600" : "bg-slate-600"
                    }`}
                  >
                    <Backpack className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-400">
                      Ăn uống điểm ngoại thành
                    </div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {itinerary.requires_bring_own_food
                        ? "🎒 Cần tự mang đồ ăn nhẹ ở điểm xa"
                        : "Đầy đủ nhà hàng gần các điểm"}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tabs chọn ngày (nếu lịch trình > 1 ngày) */}
            {itinerary.days.length > 1 && (
              <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                {itinerary.days.map((day) => (
                  <button
                    key={day.day_number}
                    onClick={() => setActiveDayTab(day.day_number)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 cursor-pointer ${
                      activeDayTab === day.day_number
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    <span>
                      Ngày {day.day_number} ({day.total_distance_km ?? 0} km)
                    </span>
                    {day.requires_bring_own_food && (
                      <span className="px-1.5 py-0.5 text-[10px] rounded bg-amber-500 text-white">
                        🎒 Tự mang đồ
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* ===================================================== */}
            {/* CHI TIẾT LỊCH TRÌNH (BỐ CỤC FULL CHIỀU RỘNG: BẢN ĐỒ & TIMELINE) */}
            {/* ===================================================== */}
            <div className="space-y-6">
              {itinerary.days
                .filter((d) => (itinerary.days.length > 1 ? d.day_number === activeDayTab : true))
                .map((day) => (
                  <div
                    key={day.day_number}
                    className="space-y-4"
                  >
                    {/* Header ngày & số liệu nhanh */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                      <h3 className="font-bold text-base text-slate-900 dark:text-white">
                        {day.day_title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
                        <span>📍 {day.total_distance_km ?? 0} km</span>
                        {day.total_visit_minutes ? (
                          <>
                            <span>&bull;</span>
                            <span>
                              ⏳ Tham quan: {Math.round((day.total_visit_minutes / 60) * 10) / 10}h
                            </span>
                          </>
                        ) : null}
                        {day.total_transit_minutes ? (
                          <>
                            <span>&bull;</span>
                            <span>🚌 Xe xa: {day.total_transit_minutes}p</span>
                          </>
                        ) : null}
                        <span>&bull;</span>
                        <span>💰 ~{formatVnd(day.estimated_day_cost_vnd)}</span>
                      </div>
                    </div>

                    {/* Bố cục 2 cột Full-Width: Cột trái Bản đồ Sticky - Cột phải Timeline */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                      {/* Cột Trái: Bản đồ Lộ trình Leaflet (Sticky khi cuộn) */}
                      <div className="lg:col-span-5 xl:col-span-5 lg:sticky lg:top-4 space-y-3">
                        <ItineraryRouteMap
                          dayNumber={day.day_number}
                          dayTitle={day.day_title}
                          totalDistanceKm={day.total_distance_km}
                          items={day.schedule_items}
                          onSwapRequest={(item: ScheduleItem) => {
                            setSwapTarget({ dayNumber: day.day_number, item });
                            setSwapSearch("");
                          }}
                          onViewDetail={(locId: string) => {
                            setDetailLocationId(locId);
                            setDetailModalOpen(true);
                          }}
                        />
                      </div>

                      {/* Cột Phải: Danh sách Chặng Dừng Timeline */}
                      <div className="lg:col-span-7 xl:col-span-7 relative border-l-2 border-indigo-400 dark:border-indigo-500/50 ml-3 sm:ml-4 space-y-4 pl-4 sm:pl-6">
                        {day.schedule_items.map((item: ScheduleItem) => {
                          const isTransit = item.item_type === "transit";
                          const isFood = item.item_type === "restaurant";
                          const needsOwnFood = Boolean(
                            item.bring_own_food || item.no_nearby_restaurant
                          );

                          if (isTransit) {
                            return (
                              <div key={item.order} className="relative">
                                <span className="absolute -left-[23px] sm:-left-[31px] top-3 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-slate-900 bg-sky-500 shadow-xs" />
                                <div className="bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200/80 dark:border-sky-800/60 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                  <div className="space-y-0.5">
                                    <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-sky-700 dark:text-sky-300">
                                      <Clock className="w-3 h-3" />
                                      <span>{item.time_slot}</span>
                                      <span>&bull;</span>
                                      <span>
                                        ⏳ {item.visit_duration_label || `${item.estimated_duration_minutes}p`}
                                      </span>
                                      <span>&bull;</span>
                                      <span>{item.category_badge}</span>
                                    </div>
                                    <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                                      {item.title}
                                    </h4>
                                    <p className="text-xs text-slate-600 dark:text-slate-300">
                                      {item.activity_suggestion}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            );
                          }

                          return (
                            <div key={item.order} className="relative group">
                              {/* Chấm tròn dòng thời gian */}
                              <span
                                className={`absolute -left-[23px] sm:-left-[31px] top-3.5 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-slate-900 shadow-xs ${
                                  needsOwnFood
                                    ? "bg-red-500"
                                    : isFood
                                    ? "bg-amber-500"
                                    : "bg-indigo-600"
                                }`}
                              />

                              {/* Khoảng cách từ điểm trước */}
                              {item.distance_from_prev_km !== undefined &&
                                item.distance_from_prev_km > 0 && (
                                  <div className="mb-1.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-indigo-50/80 dark:bg-indigo-950/50 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                                    <Navigation className="w-3 h-3" />
                                    <span>
                                      Cách điểm trước {item.distance_from_prev_km} km (~
                                      {item.travel_time_minutes ||
                                        Math.max(5, Math.round(item.distance_from_prev_km * 3.2))}p)
                                    </span>
                                  </div>
                                )}

                              {/* Card chặng dừng */}
                              <div
                                className={`bg-white dark:bg-slate-800 rounded-xl p-3.5 sm:p-4 border shadow-xs transition hover:shadow-sm ${
                                  needsOwnFood
                                    ? "border-amber-300 dark:border-amber-700"
                                    : "border-slate-200 dark:border-slate-700"
                                }`}
                              >
                                {/* Cảnh báo tự mang đồ ăn nếu có */}
                                {needsOwnFood && (
                                  <div className="mb-2 p-2 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs font-semibold flex items-center gap-2">
                                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                                    <span>
                                      {item.food_warning ||
                                        "Điểm xa nhà hàng - Dặn khách tự mang đồ ăn nhẹ và nước."}
                                    </span>
                                  </div>
                                )}

                                <div className="flex flex-col sm:flex-row gap-3.5">
                                  {/* Ảnh thu nhỏ */}
                                  {item.details?.image_url && (
                                    <div className="sm:w-28 sm:h-24 h-32 w-full shrink-0 overflow-hidden rounded-lg relative">
                                      <img
                                        src={item.details.image_url}
                                        alt={item.title}
                                        className="w-full h-full object-cover"
                                        loading="lazy"
                                      />
                                      {item.details.rating && (
                                        <div className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/70 text-amber-400 text-[10px] font-bold flex items-center gap-0.5">
                                          <Star className="w-2.5 h-2.5 fill-amber-400" />
                                          <span>{Number(item.details.rating).toFixed(1)}</span>
                                        </div>
                                      )}
                                    </div>
                                  )}

                                  {/* Chi tiết chặng */}
                                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                                    <div>
                                      <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1">
                                        <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex flex-wrap items-center gap-1.5">
                                          <Clock className="w-3 h-3" />
                                          <span>{item.time_slot}</span>
                                          <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-[11px] font-bold">
                                            ⏳ {item.visit_duration_label || `${item.estimated_duration_minutes}p`}
                                          </span>
                                          <span
                                            className={
                                              needsOwnFood
                                                ? "text-amber-700 dark:text-amber-300 font-bold"
                                                : isFood
                                                ? "text-amber-600 dark:text-amber-400"
                                                : "text-indigo-600 dark:text-indigo-400"
                                            }
                                          >
                                            {item.category_badge}
                                          </span>
                                        </div>

                                        <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
                                          💰 {item.price_range || formatVnd(item.estimated_cost_vnd)}
                                        </span>
                                      </div>

                                      <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                                        {item.title}
                                      </h4>

                                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                                        {item.activity_suggestion}
                                      </p>

                                      {/* Món đặc sắc nếu là quán ăn */}
                                      {isFood &&
                                        item.details?.top_signature_dishes &&
                                        item.details.top_signature_dishes.length > 0 && (
                                          <div className="flex flex-wrap gap-1 mt-1.5">
                                            {item.details.top_signature_dishes
                                              .slice(0, 3)
                                              .map((dish) => (
                                                <span
                                                  key={dish}
                                                  className="px-1.5 py-0.5 rounded bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 text-[10px] border border-amber-200/50 dark:border-amber-800/40"
                                                >
                                                  {dish}
                                                </span>
                                              ))}
                                          </div>
                                        )}

                                      {item.details?.address && (
                                        <div className="text-[11px] text-slate-400 dark:text-slate-500 flex items-center gap-1 mt-1 truncate">
                                          <MapPin className="w-3 h-3 shrink-0" />
                                          <span className="truncate">{item.details.address}</span>
                                        </div>
                                      )}
                                    </div>

                                    {/* Thanh Nút Bấm Thao Tác (Dễ dùng, nổi bật) */}
                                    <div className="flex items-center justify-end gap-2 pt-2.5 mt-2 border-t border-slate-100 dark:border-slate-700/60">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setSwapTarget({ dayNumber: day.day_number, item });
                                          setSwapSearch("");
                                        }}
                                        className="text-xs font-bold px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition flex items-center gap-1.5 cursor-pointer shadow-xs"
                                      >
                                        <RefreshCw className="w-3.5 h-3.5" />
                                        <span>Đổi điểm</span>
                                      </button>

                                      {item.details?.location_id &&
                                        !item.details.location_id.startsWith("bring-own-food") && (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setDetailLocationId(item.details.location_id);
                                              setDetailModalOpen(true);
                                            }}
                                            className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 transition flex items-center gap-1 cursor-pointer"
                                          >
                                            <Eye className="w-3.5 h-3.5" />
                                            <span>Chi tiết</span>
                                          </button>
                                        )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ))}
            </div>

            {/* Lưu ý thực tế */}
            {itinerary.practical_tips && itinerary.practical_tips.length > 0 && (
              <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-800/40">
                <h4 className="text-xs sm:text-sm font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5 mb-1.5">
                  <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>Lưu ý hữu ích</span>
                </h4>
                <div className="space-y-1">
                  {itinerary.practical_tips.map((tip, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-1.5 text-xs text-slate-700 dark:text-slate-300"
                    >
                      <span className="text-amber-500 font-bold shrink-0">•</span>
                      <span>{tip}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      {/* ========================================================= */}
      {/* MODAL ĐIỀU CHỈNH ĐỊA ĐIỂM DÀNH CHO SALE */}
      {/* ========================================================= */}
      {swapTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
          onClick={() => setSwapTarget(null)}
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Modal Gọn Gàng */}
            <div className="p-3.5 sm:p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50 dark:bg-slate-800/60">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  <span>
                    Đổi {swapTarget.item.item_type === "restaurant" ? "Quán Ăn" : "Điểm Tham Quan"}
                  </span>
                  <span>&bull;</span>
                  <span>Ngày {swapTarget.dayNumber} ({swapTarget.item.time_slot})</span>
                </div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate mt-0.5">
                  Thay cho:{" "}
                  <span className="text-indigo-600 dark:text-indigo-400">
                    {swapTarget.item.details?.location_name || swapTarget.item.title}
                  </span>
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSwapTarget(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 dark:hover:bg-slate-700 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Ô tìm kiếm nhanh trong danh sách gợi ý */}
            <div className="p-3 sm:px-4 border-b border-slate-100 dark:border-slate-800">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={swapSearch}
                  onChange={(e) => setSwapSearch(e.target.value)}
                  placeholder="Tìm theo tên địa điểm, món ăn, hoạt động..."
                  className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {swapSearch && (
                  <button
                    type="button"
                    onClick={() => setSwapSearch("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Danh sách các địa điểm phù hợp để thay thế */}
            <div className="p-3 sm:p-4 overflow-y-auto space-y-2.5 flex-1">
              {swapCandidates.length === 0 ? (
                <div className="text-center py-8 text-xs sm:text-sm text-slate-500">
                  Không tìm thấy địa điểm thay thế phù hợp với từ khóa.
                </div>
              ) : (
                swapCandidates.map((alt) => {
                  const matchPct =
                    alt.theme_relevance_score ||
                    alt.match_percentage ||
                    Math.min(98, Math.max(65, Math.round((alt.similarity_score || 0.75) * 100)));
                  const effScore = alt.effectiveness_score ?? matchPct;
                  const proxPct = alt.proximity_efficiency ?? 80;
                  const deltaKm = alt.delta_distance_km ?? 0;
                  const isBest = Boolean(alt.is_best_replacement);
                  const altNeedsFood = Boolean(alt.no_nearby_restaurant || alt.bring_own_food);

                  return (
                    <div
                      key={alt.location_id}
                      className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3 rounded-xl border transition ${
                        isBest
                          ? "border-emerald-500 dark:border-emerald-500/80 bg-emerald-50/40 dark:bg-emerald-950/25 ring-1 ring-emerald-400/40"
                          : "border-slate-200 dark:border-slate-700/80 hover:border-indigo-400 dark:hover:border-indigo-500 bg-white dark:bg-slate-800/70"
                      }`}
                    >
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        {alt.image_url && (
                          <img
                            src={alt.image_url}
                            alt={alt.location_name}
                            className="w-14 h-14 rounded-lg object-cover shrink-0"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5 mb-1">
                            {isBest && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-600 text-white">
                                🌟 Tối ưu nhất
                              </span>
                            )}
                            <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white truncate">
                              {alt.location_name}
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold border ${
                                effScore >= 85
                                  ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700"
                                  : effScore >= 75
                                  ? "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800"
                                  : "bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800"
                              }`}
                            >
                              ⚡ {effScore}% hiệu quả
                            </span>
                            {alt.is_in_schedule && (
                              <span className="px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                                Đã có trong lịch
                              </span>
                            )}
                          </div>

                          {/* Chỉ số chi tiết */}
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                            <span className="px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px]">
                              🎯 Khớp {Math.round(matchPct)}%
                            </span>
                            <span className="px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px]">
                              📍 Cự ly {Math.round(proxPct)}%
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                                deltaKm <= 0
                                  ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300"
                                  : deltaKm <= 1.5
                                  ? "bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300"
                                  : "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300"
                              }`}
                            >
                              {deltaKm < 0
                                ? `Rút ngắn ${Math.abs(deltaKm).toFixed(1)} km`
                                : deltaKm === 0
                                ? "Giữ nguyên km"
                                : `+${deltaKm.toFixed(1)} km`}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            {alt.rating && (
                              <span className="flex items-center gap-0.5 text-amber-600 font-semibold">
                                <Star className="w-3 h-3 fill-amber-500" />
                                {Number(alt.rating).toFixed(1)}
                              </span>
                            )}
                            {alt.distance_from_prev_km !== undefined && (
                              <span>📍 Cách chặng trước ~{alt.distance_from_prev_km} km</span>
                            )}
                            <span>
                              💰 {alt.price_range || alt.ticket_price || formatVnd(alt.estimated_cost_vnd)}
                            </span>
                          </div>

                          {altNeedsFood && (
                            <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 px-1.5 py-0.5 rounded">
                              <AlertTriangle className="w-3 h-3" />
                              <span>Xa nhà hàng - Tự mang đồ ăn</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSelectAlternative(alt)}
                        className={`shrink-0 w-full sm:w-auto px-3.5 py-2 rounded-xl text-white text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs ${
                          isBest
                            ? "bg-emerald-600 hover:bg-emerald-700"
                            : "bg-indigo-600 hover:bg-indigo-700"
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{isBest ? "Chọn tối ưu" : "Chọn thay thế"}</span>
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal chi tiết địa điểm/quán ăn */}
      <LocationDetailModal
        locationId={detailLocationId}
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
        onEditRequested={() => {}}
      />
    </div>
  );
}
