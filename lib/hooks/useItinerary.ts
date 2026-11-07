"use client";

import { useState, useCallback } from "react";
import {
  ItineraryPlanResponse,
  InspirationPrompt,
  CityType,
  PaceType,
} from "@/types/itinerary";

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
        if (days) params.append("days", days.toString());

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

  // 3. Lập lịch trình từ câu mô tả
  const planItinerary = useCallback(
    async ({
      description,
      city,
      days = 1,
      pace = "moderate",
      preferences,
    }: {
      description: string;
      city?: CityType | string;
      days?: number;
      pace?: PaceType;
      preferences?: any;
    }) => {
      if (!description.trim()) {
        setError("Vui lòng nhập mong muốn hoặc chọn một gợi ý mẫu");
        return null;
      }

      setLoading(true);
      setError(null);

      try {
        const payload: any = {
          description: description.trim(),
          duration_days: days,
          pace,
        };

        if (city && city !== "all") {
          payload.city = city;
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
  };
}
