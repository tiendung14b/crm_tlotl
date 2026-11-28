"use client";

import React, { useEffect, useState } from "react";
import { SurveyResultsDashboard } from "@/components/SurveyResultsDashboard";
import { SurveyAnalytics } from "@/lib/survey-analytics";
import { ClipboardCheck, ExternalLink, Loader2, Printer, RefreshCw } from "lucide-react";

export default function PublicSurveyResultsPage() {
  const [analytics, setAnalytics] = useState<SurveyAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadResults = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch("/api/survey/results");
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Không thể tải kết quả khảo sát");
      }
      setAnalytics(json.analytics);
    } catch (err: any) {
      setError(err?.message || "Lỗi kết nối máy chủ");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResults();
  }, []);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 py-8 px-4">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 border-t-4 border-t-blue-600 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 flex items-center justify-center shrink-0">
              <ClipboardCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold">
                Báo Cáo Kết Quả Khảo Sát Chuyên Gia Lập Lịch Trình Du Lịch
              </h1>
              <p className="text-xs sm:text-sm text-zinc-500 mt-0.5">
                Tổng hợp chuẩn hóa bộ quy tắc 2 lớp (Hard Constraints + Soft Scoring), trọng số ưu tiên &amp; thông số vận hành thực tế.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <a
              href="/survey"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Form khảo sát
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" /> In / Xuất PDF
            </button>
            <button
              type="button"
              onClick={loadResults}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Làm mới
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-xl p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {loading && !analytics ? (
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-12 flex items-center justify-center gap-2 text-sm text-zinc-500">
            <Loader2 className="h-4 w-4 animate-spin" /> Đang tổng hợp số liệu khảo sát...
          </div>
        ) : (
          <SurveyResultsDashboard analytics={analytics} />
        )}
      </div>
    </div>
  );
}
