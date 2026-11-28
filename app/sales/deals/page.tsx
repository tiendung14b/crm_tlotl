"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  List,
  KanbanSquare,
  Plus,
  Search,
  RefreshCw,
  Briefcase,
  TrendingUp,
  Target,
  CheckCircle2,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { KanbanBoard } from "@/components/deals/KanbanBoard";
import { DealsTableView } from "@/components/deals/DealsTableView";
import {
  DealFormModal,
  SimpleCustomerOption,
} from "@/components/deals/DealFormModal";
import { DealRecord, SalesOwner } from "@/lib/db";
import {
  DEAL_STAGE_MAP,
  DEAL_STAGES,
  DealStageId,
  formatShortVND,
  formatVND,
} from "@/lib/sales-constants";

interface DealsStats {
  totalDeals: number;
  openDeals: number;
  totalPipelineValue: number;
  weightedForecastValue: number;
  wonValue: number;
  wonCount: number;
}

export default function DealsPage() {
  const router = useRouter();
  const [view, setView] = useState<"kanban" | "table">("kanban");

  const [deals, setDeals] = useState<DealRecord[]>([]);
  const [customers, setCustomers] = useState<SimpleCustomerOption[]>([]);
  const [owners, setOwners] = useState<SalesOwner[]>([]);
  const [stats, setStats] = useState<DealsStats>({
    totalDeals: 0,
    openDeals: 0,
    totalPipelineValue: 0,
    weightedForecastValue: 0,
    wonValue: 0,
    wonCount: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState("all");
  const [ownerFilter, setOwnerFilter] = useState("all");

  // Modals
  const [formOpen, setFormOpen] = useState(false);
  const [editingDeal, setEditingDeal] = useState<DealRecord | null>(null);
  const [defaultStage, setDefaultStage] = useState<DealStageId>("new");
  const [deletingDeal, setDeletingDeal] = useState<DealRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchDeals = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (stageFilter !== "all") params.set("stage", stageFilter);
      if (ownerFilter !== "all") params.set("ownerId", ownerFilter);

      const res = await fetch(`/api/deals?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể tải danh sách Cơ hội");
        return;
      }

      setDeals(data.deals || []);
      setCustomers(data.customers || []);
      setOwners(data.owners || []);
      if (data.stats) setStats(data.stats);
    } catch (err) {
      console.error(err);
      setError("Lỗi kết nối khi tải pipeline Cơ hội.");
    } finally {
      setLoading(false);
    }
  }, [search, stageFilter, ownerFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDeals();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchDeals]);

  const handleMoveDeal = async (
    dealId: string,
    targetStage: DealStageId,
    targetIndex: number
  ) => {
    const prevDeals = deals;
    // Optimistic update
    setDeals((curr) =>
      curr.map((d) =>
        d.id === dealId
          ? {
              ...d,
              stage: targetStage,
              probability: DEAL_STAGE_MAP[targetStage].probability,
              order_index: targetIndex,
            }
          : d
      )
    );

    try {
      const res = await fetch(`/api/deals/${dealId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stage: targetStage,
          order_index: targetIndex,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Không thể cập nhật giai đoạn.");
        setDeals(prevDeals);
        return;
      }
      await fetchDeals();
    } catch (err) {
      console.error(err);
      setError("Lỗi kết nối khi chuyển giai đoạn.");
      setDeals(prevDeals);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingDeal) return;
    try {
      setDeleting(true);
      const res = await fetch(`/api/deals/${deletingDeal.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Không thể xóa cơ hội.");
        return;
      }
      setDeletingDeal(null);
      await fetchDeals();
    } catch (err) {
      console.error(err);
      setError("Lỗi kết nối khi xóa cơ hội.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="flex flex-col flex-1 min-w-0 h-full bg-zinc-50/50 dark:bg-zinc-950/50">
      <Header />

      <div className="flex-1 flex flex-col p-6 md:p-8 overflow-hidden space-y-5">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">
              Pipeline Cơ hội (Deals)
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Theo dõi tiến độ tư vấn tour B2C, báo giá và doanh thu dự kiến theo từng giai đoạn.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-900 p-1 rounded-lg border dark:border-zinc-800">
              <Button
                variant={view === "kanban" ? "secondary" : "ghost"}
                size="sm"
                className={`h-8 ${
                  view === "kanban"
                    ? "bg-white dark:bg-zinc-800 shadow-xs"
                    : "text-zinc-500"
                }`}
                onClick={() => setView("kanban")}
              >
                <KanbanSquare className="size-4 mr-1.5" />
                Kanban
              </Button>
              <Button
                variant={view === "table" ? "secondary" : "ghost"}
                size="sm"
                className={`h-8 ${
                  view === "table"
                    ? "bg-white dark:bg-zinc-800 shadow-xs"
                    : "text-zinc-500"
                }`}
                onClick={() => setView("table")}
              >
                <List className="size-4 mr-1.5" />
                Danh sách
              </Button>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchDeals()}
              disabled={loading}
            >
              <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
            </Button>

            <Button
              size="sm"
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
              onClick={() => {
                setEditingDeal(null);
                setDefaultStage("new");
                setFormOpen(true);
              }}
            >
              <Plus className="size-4 mr-1.5" />
              Tạo Cơ hội mới
            </Button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 shrink-0">
          <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
              <span>Cơ hội đang mở</span>
              <Briefcase className="size-4 text-blue-500" />
            </div>
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 mt-1">
              {stats.openDeals}
              <span className="text-xs font-normal text-zinc-400 ml-1.5">
                / {stats.totalDeals} tổng
              </span>
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
              <span>Tổng giá trị Pipeline</span>
              <TrendingUp className="size-4 text-indigo-500" />
            </div>
            <p
              className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 mt-1"
              title={formatVND(stats.totalPipelineValue)}
            >
              {formatShortVND(stats.totalPipelineValue)}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
              <span>Dự báo theo xác suất</span>
              <Target className="size-4 text-amber-500" />
            </div>
            <p
              className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1"
              title={formatVND(stats.weightedForecastValue)}
            >
              {formatShortVND(stats.weightedForecastValue)}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
              <span>Đã chốt Won ({stats.wonCount})</span>
              <CheckCircle2 className="size-4 text-emerald-500" />
            </div>
            <p
              className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1"
              title={formatVND(stats.wonValue)}
            >
              {formatShortVND(stats.wonValue)}
            </p>
          </div>
        </div>

        {/* Filters Toolbar */}
        <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs flex flex-col md:flex-row gap-3 shrink-0">
          <div className="relative flex-1">
            <Search className="size-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo tên cơ hội, mã DL, điểm đến, tên/SĐT khách..."
              className="pl-9"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              className="h-9 rounded-lg border border-input bg-background px-3 text-xs font-medium outline-none"
            >
              <option value="all">Tất cả giai đoạn</option>
              {DEAL_STAGES.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.title}
                </option>
              ))}
            </select>

            <select
              value={ownerFilter}
              onChange={(e) => setOwnerFilter(e.target.value)}
              className="h-9 rounded-lg border border-input bg-background px-3 text-xs font-medium outline-none"
            >
              <option value="all">Tất cả Sale phụ trách</option>
              {owners.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-sm text-rose-600 dark:text-rose-400 shrink-0">
            {error}
          </div>
        )}

        {/* Content Area */}
        <div className="flex-1 overflow-hidden">
          {view === "kanban" ? (
            <KanbanBoard
              deals={deals}
              onMoveDeal={handleMoveDeal}
              onOpenDeal={(id) => router.push(`/sales/deals/${id}`)}
              onAddDealInStage={(stage) => {
                setEditingDeal(null);
                setDefaultStage(stage);
                setFormOpen(true);
              }}
            />
          ) : (
            <div className="h-full overflow-y-auto pb-4">
              <DealsTableView
                deals={deals}
                onOpenDeal={(id) => router.push(`/sales/deals/${id}`)}
                onEditDeal={(deal) => {
                  setEditingDeal(deal);
                  setFormOpen(true);
                }}
                onDeleteDeal={(deal) => setDeletingDeal(deal)}
              />
            </div>
          )}
        </div>
      </div>

      {/* Create / Edit Deal Modal */}
      <DealFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        deal={editingDeal}
        customers={customers}
        owners={owners}
        defaultStage={defaultStage}
        onSaved={() => fetchDeals()}
      />

      {/* Delete Confirm */}
      <ConfirmDialog
        open={Boolean(deletingDeal)}
        onOpenChange={(open) => !open && setDeletingDeal(null)}
        title="Xóa cơ hội (Deal)?"
        description={
          <span>
            Bạn có chắc muốn xóa cơ hội <strong>{deletingDeal?.title}</strong> (
            {deletingDeal?.code})? Toàn bộ checklist và lịch sử trao đổi riêng của
            cơ hội này cũng sẽ bị xóa.
          </span>
        }
        confirmText="Xóa cơ hội"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
