"use client";

import { useState, useCallback } from "react";
import {
  ItineraryPlanResponse,
  InspirationPrompt,
  CityType,
  PaceType,
  BudgetType,
  LocationDetail,
} from "@/types/itinerary";

function fmtClock(mins: number): string {
  const m = Math.max(0, Math.min(23 * 60 + 55, Math.round(mins / 5) * 5));
  const hh = String(Math.floor(m / 60)).padStart(2, "0");
  const mm = String(m % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}

function formatDurationVn(mins: number): string {
  if (mins >= 60) {
    const h = Math.floor(mins / 60);
    const rem = mins % 60;
    return rem === 0 ? `${h} giờ (${mins} phút)` : `${h} giờ ${rem} phút (${mins} phút)`;
  }
  return `${mins} phút`;
}

function calcHaversineKm(
  lat1?: number | null,
  lng1?: number | null,
  lat2?: number | null,
  lng2?: number | null
): number {
  if (lat1 == null || lng1 == null || lat2 == null || lng2 == null) return 0;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const r = 6371;
  const dLat = toRad(Number(lat2) - Number(lat1));
  const dLng = toRad(Number(lng2) - Number(lng1));
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(Number(lat1))) *
      Math.cos(toRad(Number(lat2))) *
      Math.sin(dLng / 2) ** 2;
  return Number((2 * r * Math.asin(Math.sqrt(a))).toFixed(2));
}

export function useItinerary() {
  const [loading, setLoading] = useState(false);
  const [promptLoading, setPromptLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [itinerary, setItinerary] = useState<ItineraryPlanResponse | null>(null);
  const [promptsCatalog, setPromptsCatalog] = useState<InspirationPrompt[]>([]);

  // 1. Sinh mô tả tự động (Quick Prompt Generator)
  const generateRandomPrompt = useCallback(
    async (city?: string, theme?: string, days?: number): Promise<InspirationPrompt | null> => {
      try {
        setPromptLoading(true);
        setError(null);
        const params = new URLSearchParams();
        if (city && city !== "all") params.append("city", city);
        if (theme && theme !== "all") params.append("theme", theme);
        if (days) params.append("days", Math.min(2, Math.max(1, days)).toString());

        const res = await fetch(`/api/recommender/itinerary/prompts/generate?${params.toString()}`);
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || "Không thể sinh gợi ý tự động");
        }
        const data = await res.json();
        return data as InspirationPrompt;
      } catch (err: any) {
        console.error("generateRandomPrompt error:", err);
        setError(err.message || "Lỗi khi sinh ý tưởng du lịch");
        return null;
      } finally {
        setPromptLoading(false);
      }
    },
    []
  );

  // 2. Tải thư viện gợi ý mẫu
  const fetchPromptsCatalog = useCallback(async (city?: string, theme?: string) => {
    try {
      const params = new URLSearchParams();
      if (city && city !== "all") params.append("city", city);
      if (theme && theme !== "all") params.append("theme", theme);

      const res = await fetch(`/api/recommender/itinerary/prompts?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.prompts)) {
          setPromptsCatalog(data.prompts);
        }
      }
    } catch (err) {
      console.error("fetchPromptsCatalog error:", err);
    }
  }, []);

  // 3. Lập lịch trình từ câu mô tả (kèm ngân sách & giới hạn tối đa 2 ngày)
  const planItinerary = useCallback(
    async ({
      description,
      city,
      days = 1,
      pace = "moderate",
      budget = "auto",
      maxBudgetVnd,
      preferences,
    }: {
      description: string;
      city?: CityType | string;
      days?: number;
      pace?: PaceType;
      budget?: BudgetType | string;
      maxBudgetVnd?: number;
      preferences?: any;
    }) => {
      if (!description.trim()) {
        setError("Vui lòng nhập mong muốn hoặc chọn một gợi ý mẫu");
        return null;
      }

      setLoading(true);
      setError(null);

      try {
        const clampedDays = Math.min(2, Math.max(1, Number(days) || 1));
        const payload: any = {
          description: description.trim(),
          duration_days: clampedDays,
          pace,
        };

        if (city && city !== "all") {
          payload.city = city;
        }
        if (budget && budget !== "auto") {
          payload.budget = budget;
        }
        if (maxBudgetVnd && maxBudgetVnd > 0) {
          payload.max_budget_vnd = maxBudgetVnd;
        }
        if (preferences) {
          payload.preferences = preferences;
        }

        const executeRequest = async () => {
          return await fetch("/api/recommender/itinerary/plan", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
        };

        let res = await executeRequest();

        // If transient 5xx server error, auto-retry once after 800ms
        if (!res.ok && res.status >= 500) {
          await new Promise((resolve) => setTimeout(resolve, 800));
          res = await executeRequest();
        }

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || "Không thể tạo lịch trình, vui lòng thử lại sau.");
        }

        const json = await res.json();
        const plan = json.data as ItineraryPlanResponse;
        setItinerary(plan);
        return plan;
      } catch (err: any) {
        console.error("planItinerary error:", err);
        setError(err.message || "Đã xảy ra lỗi khi lập lịch trình");
        return null;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // 4. Tính năng cho Sale: Thay đổi địa điểm tại một khung giờ bất kỳ và tự động tính lại khoảng cách + ngân sách
  const replaceScheduleItem = useCallback(
    (dayNumber: number, itemOrder: number, newLoc: LocationDetail) => {
      setItinerary((prev) => {
        if (!prev) return prev;

        let totalAttractionsCost = 0;
        let totalDiningCost = 0;
        let anyBringFood = false;

        const updatedDays = prev.days.map((day) => {
          if (day.day_number !== dayNumber) {
            day.schedule_items.forEach((it) => {
              const cost = Number(it.estimated_cost_vnd || it.details?.estimated_cost_vnd || 0);
              if (it.item_type === "attraction") totalAttractionsCost += cost;
              else totalDiningCost += cost;
              if (it.bring_own_food || it.no_nearby_restaurant) anyBringFood = true;
            });
            return day;
          }

          // Thay thế item được chọn
          const rawItems = day.schedule_items.map((item) => {
            if (item.order !== itemOrder) return item;

            const isFood = item.item_type === "restaurant";
            const prefix = item.title.includes(":") ? item.title.split(":")[0] : isFood ? "Ẩm thực" : "Tham quan";
            const newCost = Number(newLoc.estimated_cost_vnd ?? item.estimated_cost_vnd ?? 0);
            const newPriceRange = newLoc.price_range || newLoc.ticket_price || item.price_range;
            const newDuration = Number(
              newLoc.recommended_duration_minutes || item.estimated_duration_minutes || 75
            );
            const newDurLabel = newLoc.visit_duration_label || formatDurationVn(newDuration);
            const noNearbyRes = Boolean(newLoc.no_nearby_restaurant);
            const bringFood = Boolean(newLoc.bring_own_food || noNearbyRes);
            const foodWarn = newLoc.food_warning || null;

            const newSuggestion = isFood
              ? bringFood && foodWarn
                ? foodWarn
                : `Thưởng thức ${newLoc.top_signature_dishes?.slice(0, 3).join(", ") || "món ngon đặc trưng"} tại ${newLoc.location_name} (${newDurLabel}).`
              : `Thời lượng tham quan gợi ý: ${newDurLabel}. Khám phá ${newLoc.location_name}, trải nghiệm ${newLoc.top_activities?.slice(0, 2).join(", ") || "không gian đặc sắc"}${foodWarn ? ` ${foodWarn}` : "."}`;

            // Đưa địa điểm cũ vào danh sách alternatives
            const updatedAlts = [
              item.details,
              ...(item.alternatives || []).filter((a) => a.location_id !== newLoc.location_id),
            ];

            return {
              ...item,
              title: `${prefix}: ${newLoc.location_name}`,
              activity_suggestion: newSuggestion,
              estimated_duration_minutes: newDuration,
              visit_duration_label: newDurLabel,
              estimated_cost_vnd: newCost,
              price_range: newPriceRange,
              is_far_attraction: Boolean(newLoc.is_far_attraction),
              bring_own_food: bringFood,
              no_nearby_restaurant: noNearbyRes,
              nearest_restaurant_km: newLoc.nearest_restaurant_km,
              food_warning: foodWarn,
              details: {
                ...newLoc,
              },
              alternatives: updatedAlts,
            };
          });

          // Tính lại đồng hồ thời gian (time_slot), khoảng cách liên tiếp (distance_from_prev_km) và chi phí trong ngày
          let prevLat: number | null | undefined = null;
          let prevLng: number | null | undefined = null;
          let dayDistKm = 0;
          let dayCostVnd = 0;
          let dayVisitMins = 0;
          let dayBringFood = false;
          let clockMin = 7 * 60 + 30;

          const recalculatedItems = rawItems.map((it, idx) => {
            const curLat = it.details?.latitude;
            const curLng = it.details?.longitude;
            const dist =
              prevLat != null && prevLng != null && curLat != null && curLng != null
                ? calcHaversineKm(prevLat, prevLng, curLat, curLng)
                : 0;
            if (curLat != null && curLng != null) {
              prevLat = curLat;
              prevLng = curLng;
            }
            const travelMins = dist === 0 ? 0 : Math.max(5, Math.round((dist * 3.2) / 5) * 5);
            if (idx > 0 && it.item_type !== "transit") {
              clockMin += Math.min(15, travelMins);
            }
            if (it.period === "lunch" && clockMin < 11 * 60 + 30) {
              clockMin = 11 * 60 + 45;
            }
            if (it.period === "dinner" && it.item_type === "restaurant" && clockMin < 18 * 60 + 15) {
              clockMin = 18 * 60 + 30;
            }
            const dur = Number(it.estimated_duration_minutes || 60);
            const newTimeSlot = `${fmtClock(clockMin)} - ${fmtClock(clockMin + dur)}`;
            clockMin += dur;

            dayDistKm += dist;
            if (it.item_type !== "transit") {
              dayVisitMins += dur;
            }
            const cost = Number(it.estimated_cost_vnd || it.details?.estimated_cost_vnd || 0);
            dayCostVnd += cost;
            if (it.item_type === "attraction") totalAttractionsCost += cost;
            else if (it.item_type === "restaurant") totalDiningCost += cost;
            if (it.bring_own_food || it.no_nearby_restaurant) {
              dayBringFood = true;
              anyBringFood = true;
            }
            return {
              ...it,
              time_slot: newTimeSlot,
              distance_from_prev_km: dist,
              travel_time_minutes: travelMins,
            };
          });

          return {
            ...day,
            total_distance_km: Number(dayDistKm.toFixed(2)),
            total_visit_minutes: dayVisitMins,
            estimated_day_cost_vnd: dayCostVnd,
            requires_bring_own_food: dayBringFood,
            schedule_items: recalculatedItems,
          };
        });

        const totalCost = totalAttractionsCost + totalDiningCost;
        const dailyAvg = Math.round(totalCost / Math.max(1, prev.duration_days));
        const updatedBudgetSummary = prev.budget_summary
          ? {
              ...prev.budget_summary,
              total_estimated_cost_vnd: totalCost,
              daily_average_cost_vnd: dailyAvg,
              attractions_cost_vnd: totalAttractionsCost,
              dining_cost_vnd: totalDiningCost,
              within_budget: dailyAvg <= (prev.budget_summary.target_max_daily_vnd || 1500000) * 1.15,
              requires_bring_own_food: anyBringFood,
            }
          : undefined;

        return {
          ...prev,
          requires_bring_own_food: anyBringFood,
          budget_summary: updatedBudgetSummary,
          days: updatedDays,
          itinerary_options: prev.itinerary_options?.map((opt) =>
            opt.option_id === (prev.option_id || "option-1")
              ? {
                  ...opt,
                  requires_bring_own_food: anyBringFood,
                  budget_summary: updatedBudgetSummary,
                  days: updatedDays,
                }
              : opt
          ),
        };
      });
    },
    []
  );

  // 5. Tính năng cho Sale: Chuyển đổi giữa 3 Phương Án Lịch Trình để so sánh
  const selectItineraryOption = useCallback((optionId: string) => {
    setItinerary((prev) => {
      if (!prev || !prev.itinerary_options) return prev;
      const targetOpt = prev.itinerary_options.find((o) => o.option_id === optionId);
      if (!targetOpt) return prev;
      return {
        ...prev,
        option_id: targetOpt.option_id,
        strategy_badge: targetOpt.strategy_badge,
        strategy_description: targetOpt.strategy_description,
        itinerary_id: targetOpt.itinerary_id,
        title: targetOpt.title,
        budget_summary: targetOpt.budget_summary,
        comparison_metrics: targetOpt.comparison_metrics,
        requires_bring_own_food: targetOpt.requires_bring_own_food,
        total_attractions: targetOpt.total_attractions,
        total_restaurants: targetOpt.total_restaurants,
        total_schedule_items: targetOpt.total_schedule_items,
        days: targetOpt.days,
        practical_tips: targetOpt.practical_tips,
      };
    });
  }, []);

  return {
    itinerary,
    setItinerary,
    loading,
    promptLoading,
    error,
    setError,
    promptsCatalog,
    generateRandomPrompt,
    fetchPromptsCatalog,
    planItinerary,
    replaceScheduleItem,
    selectItineraryOption,
  };
}
