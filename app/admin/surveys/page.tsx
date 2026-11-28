"use client";

import React, { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { useAuth } from "@/components/auth/AuthContext";
import { SurveyResultsDashboard } from "@/components/SurveyResultsDashboard";
import { SurveyAnalytics } from "@/lib/survey-analytics";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  ClipboardList,
  Copy,
  Download,
  ExternalLink,
  Eye,
  RefreshCw,
  Trash2,
  Check,
  Loader2,
  BarChart3,
  Users,
} from "lucide-react";

interface SurveyItem {
  id: string;
  survey_version: string;
  survey_mode?: string;
  respondent_name: string | null;
  respondent_role: string;
  years_experience: string;
  customer_segment: string | null;
  regions: string[];
  created_at: string;
  payload: any;
}

interface SurveyStats {
  total_responses: number;
  by_role: Record<string, number>;
  avg_weights: {
    w_match: number;
    w_route: number;
    w_time: number;
    w_budget: number;
    w_diversity: number;
  };
  rule_stats: Record<string, { hard: number; soft: number; optional: number }>;
  case_avg_scores: Record<string, number>;
}

const ROLE_LABELS: Record<string, string> = {
  director_founder: "Giám đốc / Chủ DN",
  department_head: "Trưởng phòng",
  tour_operator: "Điều hành Tour",
  tour_sale: "Sale Tour",
  tour_guide: "Hướng dẫn viên",
  product_manager: "Quản lý sản phẩm",
  other: "Khác",
};

const EXP_LABELS: Record<string, string> = {
  lt_1: "< 1 năm",
  "1_3": "1–3 năm",
  "3_5": "3–5 năm",
  gt_5: "> 5 năm",
};

const CASE_LABELS: Record<string, string> = {
  case_1_hanoi_1d_culture: "Hà Nội 1 ngày",
  case_2_hanoi_2d_outskirts: "Hà Nội 2 ngày",
  case_3_ninhbinh_1d_nature: "Ninh Bình 1 ngày",
};

const MODE_LABELS: Record<string, string> = {
  busy: "Nhanh ~2p",
  moderate: "Vừa ~4p",
  free: "Đầy đủ ~6p",
};

export default function AdminSurveysPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<SurveyItem[]>([]);
  const [stats, setStats] = useState<SurveyStats | null>(null);
  const [analytics, setAnalytics] = useState<SurveyAnalytics | null>(null);
  const [activeTab, setActiveTab] = useState<"analytics" | "responses">("analytics");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const [selectedItem, setSelectedItem] = useState<SurveyItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SurveyItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchSurveys = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch("/api/survey");
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Không thể tải danh sách phản hồi");
      }
      setItems(json.data || []);
      setStats(json.stats || null);
      setAnalytics(json.analytics || null);
    } catch (err: any) {
      setError(err?.message || "Lỗi kết nối máy chủ");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSurveys();
  }, []);

  const handleCopySurveyLink = async () => {
    const url = `${window.location.origin}/survey`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      window.prompt("Sao chép đường dẫn khảo sát:", url);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      const res = await fetch(`/api/survey?id=${encodeURIComponent(deleteTarget.id)}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Xóa thất bại");
      }
      setDeleteTarget(null);
      await fetchSurveys();
    } catch (err: any) {
      alert(err?.message || "Không thể xóa phản hồi");
    } finally {
      setDeleting(false);
    }
  };

  const canDelete = user?.role === "admin" || user?.role === "manager";

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <div className="p-6 space-y-6 max-w-7xl w-full mx-auto">
        <div>
          <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
            Khảo Sát Chuyên Gia Ngành Du Lịch
          </h1>
          <p className="text-sm text-zinc-500">
            Thu thập phản hồi thực tế để chuẩn hóa bộ quy tắc và trọng số lập lịch trình
          </p>
        </div>

        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 flex items-center justify-center">
              <ClipboardList className="h-5 w-5" />
            </div>
            <div>
              <div className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">
                Trang khảo sát công khai: <code className="text-blue-600">/survey</code>
              </div>
              <div className="text-xs text-zinc-500">
                Gửi đường dẫn này cho Giám đốc, Điều hành, Sale, HDV (không cần đăng nhập CRM)
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleCopySurveyLink}>
              {copiedLink ? <Check className="h-4 w-4 mr-1.5 text-emerald-600" /> : <Copy className="h-4 w-4 mr-1.5" />}
              {copiedLink ? "Đã sao chép link" : "Copy link gửi chuyên gia"}
            </Button>
            <a
              href="/survey/results"
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <BarChart3 className="h-4 w-4 mr-1.5" />
              Trang kết quả công khai
            </a>
            <a
              href="/survey"
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <ExternalLink className="h-4 w-4 mr-1.5" />
              Mở khảo sát
            </a>
            <a
              href="/api/survey?export=json"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <Download className="h-4 w-4 mr-1.5" />
              Tải JSON
            </a>
            <a
              href="/api/survey?export=csv"
              className={buttonVariants({ variant: "default", size: "sm" })}
            >
              <Download className="h-4 w-4 mr-1.5" />
              Tải Excel (CSV)
            </a>
            <Button variant="ghost" size="sm" onClick={fetchSurveys} disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </div>

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4">
            <div className="flex items-center justify-between text-xs text-zinc-500 mb-1">
              <span>Tổng số phản hồi đã nhận</span>
              <Users className="h-4 w-4 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
              {stats?.total_responses ?? 0}
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {Object.entries(stats?.by_role || {}).map(([role, count]) => (
                <Badge key={role} variant="secondary" className="text-[11px]">
                  {ROLE_LABELS[role] || role}: {count}
                </Badge>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4">
            <div className="flex items-center justify-between text-xs text-zinc-500 mb-1">
              <span>Trọng số ưu tiên trung bình (100đ)</span>
              <BarChart3 className="h-4 w-4 text-teal-600" />
            </div>
            {stats && stats.total_responses > 0 ? (
              <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs mt-2">
                <div>Đúng gu: <strong>{stats.avg_weights.w_match}%</strong></div>
                <div>Tuyến đường: <strong>{stats.avg_weights.w_route}%</strong></div>
                <div>Giờ &amp; nhịp độ: <strong>{stats.avg_weights.w_time}%</strong></div>
                <div>Ngân sách: <strong>{stats.avg_weights.w_budget}%</strong></div>
                <div>Đa dạng: <strong>{stats.avg_weights.w_diversity}%</strong></div>
              </div>
            ) : (
              <div className="text-sm text-zinc-400 mt-2">Chưa có dữ liệu thống kê</div>
            )}
          </div>

          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4">
            <div className="flex items-center justify-between text-xs text-zinc-500 mb-1">
              <span>Điểm TB 3 lịch trình mẫu (thang 5)</span>
              <ClipboardList className="h-4 w-4 text-amber-600" />
            </div>
            {stats && Object.keys(stats.case_avg_scores).length > 0 ? (
              <div className="space-y-1 text-xs mt-2">
                {Object.entries(stats.case_avg_scores).map(([cid, score]) => (
                  <div key={cid} className="flex justify-between">
                    <span>{CASE_LABELS[cid] || cid}</span>
                    <strong>{score} / 5.0</strong>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-zinc-400 mt-2">Chưa có dữ liệu chấm điểm</div>
            )}
          </div>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-2">
          <button
            type="button"
            onClick={() => setActiveTab("analytics")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === "analytics"
                ? "bg-blue-600 text-white"
                : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            }`}
          >
            Phân tích kết quả ({analytics?.total_responses ?? items.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("responses")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === "responses"
                ? "bg-blue-600 text-white"
                : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            }`}
          >
            Danh sách phiếu chi tiết ({items.length})
          </button>
        </div>

        {activeTab === "analytics" ? (
          loading && !analytics ? (
            <div className="p-8 flex items-center justify-center text-zinc-500 text-sm gap-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl">
              <Loader2 className="h-4 w-4 animate-spin" /> Đang tổng hợp số liệu...
            </div>
          ) : (
            <SurveyResultsDashboard analytics={analytics} />
          )
        ) : (
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
            <h3 className="font-semibold text-sm">Danh sách phiếu khảo sát ({items.length})</h3>
          </div>

          {error && (
            <div className="p-4 text-sm text-red-600 bg-red-50 dark:bg-red-950/30">{error}</div>
          )}

          {loading ? (
            <div className="p-8 flex items-center justify-center text-zinc-500 text-sm gap-2">
              <Loader2 className="h-4 w-4 animate-spin" /> Đang tải dữ liệu...
            </div>
          ) : items.length === 0 ? (
            <div className="p-8 text-center text-zinc-500 text-sm">
              Chưa có phản hồi nào. Hãy mở <code>/survey</code> hoặc gửi link cho chuyên gia để thu thập dữ liệu.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-zinc-50 dark:bg-zinc-950/50 text-xs text-zinc-500 border-b border-zinc-200 dark:border-zinc-800">
                  <tr>
                    <th className="px-4 py-3">Người trả lời</th>
                    <th className="px-4 py-3">Chế độ</th>
                    <th className="px-4 py-3">Vai trò</th>
                    <th className="px-4 py-3">Kinh nghiệm</th>
                    <th className="px-4 py-3">Tuyến điểm</th>
                    <th className="px-4 py-3">Trọng số (Gu / Tuyến)</th>
                    <th className="px-4 py-3">Thời gian gửi</th>
                    <th className="px-4 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {items.map((item) => {
                    const wt = item.payload?.weights?.itinerary_100;
                    const roleText =
                      item.respondent_role === "other" && item.payload?.expert_profile?.role_other
                        ? item.payload.expert_profile.role_other
                        : ROLE_LABELS[item.respondent_role] || item.respondent_role;
                    return (
                      <tr key={item.id} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40">
                        <td className="px-4 py-3 font-medium">
                          {item.respondent_name || <span className="text-zinc-400 italic">Ẩn danh</span>}
                          <div className="text-[11px] text-zinc-400 font-mono">{item.id}</div>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="secondary" className="text-[11px]">
                            {MODE_LABELS[item.survey_mode || "free"] || "Đầy đủ"}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="outline">{roleText}</Badge>
                        </td>
                        <td className="px-4 py-3 text-xs">{EXP_LABELS[item.years_experience] || item.years_experience}</td>
                        <td className="px-4 py-3 text-xs">{item.regions.join(", ")}</td>
                        <td className="px-4 py-3 text-xs">
                          {wt ? `${wt.w_match}% / ${wt.w_route}%` : "-"}
                        </td>
                        <td className="px-4 py-3 text-xs text-zinc-500">
                          {new Date(item.created_at).toLocaleString("vi-VN")}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1">
                            <Button variant="ghost" size="sm" onClick={() => setSelectedItem(item)}>
                              <Eye className="h-4 w-4 mr-1" /> Chi tiết
                            </Button>
                            {canDelete && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                onClick={() => setDeleteTarget(item)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          </div>
        )}
      </div>

      {/* Detail Dialog */}
      <Dialog open={!!selectedItem} onOpenChange={(open) => !open && setSelectedItem(null)}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Chi tiết phiếu khảo sát: {selectedItem?.respondent_name || "Ẩn danh"}
            </DialogTitle>
            <DialogDescription>
              Mã phiếu: {selectedItem?.id} &middot;{" "}
              {selectedItem ? new Date(selectedItem.created_at).toLocaleString("vi-VN") : ""}
            </DialogDescription>
          </DialogHeader>
          {selectedItem && (
            <pre className="bg-zinc-950 text-zinc-100 p-4 rounded-lg text-xs overflow-auto max-h-[60vh]">
              {JSON.stringify(selectedItem.payload, null, 2)}
            </pre>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Xóa phiếu khảo sát?"
        description={`Bạn có chắc muốn xóa phản hồi "${deleteTarget?.respondent_name || deleteTarget?.id}" không? Thao tác này không thể hoàn tác.`}
        confirmText={deleting ? "Đang xóa..." : "Xóa phản hồi"}
        variant="danger"
        onConfirm={handleDelete}
      />
    </div>
  );
}
