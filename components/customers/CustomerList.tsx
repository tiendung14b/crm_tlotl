"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Users,
  Building2,
  Plus,
  Search,
  Phone,
  Mail,
  MapPin,
  Eye,
  Pencil,
  Trash2,
  RefreshCw,
  Crown,
  MessageSquare,
  TrendingUp,
  FileText,
  Calendar,
  AlertTriangle,
  CheckSquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { CustomerFormModal } from "./CustomerFormModal";
import { CustomerRecord, SalesOwner } from "@/lib/db";
import {
  B2B_CUSTOMER_SOURCES,
  CUSTOMER_SOURCES,
  CUSTOMER_STATUSES,
  CUSTOMER_STATUS_MAP,
  CustomerType,
  formatRelativeInteraction,
  formatShortVND,
  formatVND,
  getCustomerDisplayName,
} from "@/lib/sales-constants";

interface CustomerStats {
  total: number;
  consulting: number;
  booked: number;
  vip: number;
  totalWonValue: number;
  totalB2C?: number;
  totalB2B?: number;
  openComplaints?: number;
  upcomingMeetings?: number;
}

interface CustomerListProps {
  defaultSegment?: "all" | "b2c" | "b2b";
}

export function CustomerList({ defaultSegment = "all" }: CustomerListProps) {
  const router = useRouter();

  const [segment, setSegment] = useState<"all" | "b2c" | "b2b">(defaultSegment);
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [owners, setOwners] = useState<SalesOwner[]>([]);
  const [stats, setStats] = useState<CustomerStats>({
    total: 0,
    consulting: 0,
    booked: 0,
    vip: 0,
    totalWonValue: 0,
    totalB2C: 0,
    totalB2B: 0,
    openComplaints: 0,
    upcomingMeetings: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [ownerFilter, setOwnerFilter] = useState("all");

  // Modals
  const [formOpen, setFormOpen] = useState(false);
  const [modalDefaultType, setModalDefaultType] = useState<CustomerType>(
    defaultSegment === "b2b" ? "b2b" : "b2c"
  );
  const [editingCustomer, setEditingCustomer] = useState<CustomerRecord | null>(
    null
  );
  const [deletingCustomer, setDeletingCustomer] =
    useState<CustomerRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const params = new URLSearchParams();
      if (segment !== "all") params.set("type", segment);
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (sourceFilter !== "all") params.set("source", sourceFilter);
      if (ownerFilter !== "all") params.set("ownerId", ownerFilter);

      const res = await fetch(`/api/customers?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể tải danh sách khách hàng");
        return;
      }
      setCustomers(data.customers || []);
      setOwners(data.owners || []);
      if (data.stats) setStats(data.stats);
    } catch (err) {
      console.error(err);
      setError("Lỗi kết nối khi tải dữ liệu khách hàng.");
    } finally {
      setLoading(false);
    }
  }, [segment, search, statusFilter, sourceFilter, ownerFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCustomers();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchCustomers]);

  const handleDeleteConfirm = async () => {
    if (!deletingCustomer) return;
    try {
      setDeleting(true);
      const res = await fetch(`/api/customers/${deletingCustomer.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Không thể xóa khách hàng.");
        return;
      }
      setDeletingCustomer(null);
      await fetchCustomers();
    } catch (err) {
      console.error(err);
      setError("Lỗi kết nối khi xóa khách hàng.");
    } finally {
      setDeleting(false);
    }
  };

  const allSources = Array.from(
    new Set([...CUSTOMER_SOURCES, ...B2B_CUSTOMER_SOURCES])
  );

  const isB2BView = segment === "b2b";

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight flex items-center gap-2">
            {isB2BView ? (
              <Building2 className="size-6 text-indigo-600" />
            ) : (
              <Users className="size-6 text-blue-600" />
            )}
            {isB2BView
              ? "Khách hàng B2B (Doanh nghiệp)"
              : segment === "b2c"
                ? "Khách hàng B2C (Cá nhân)"
                : "Quản lý Khách hàng (B2B & B2C)"}
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {isB2BView
              ? "Quản lý doanh nghiệp đối tác, người đại diện, hợp đồng URL động, cuộc họp, khiếu nại và giao việc."
              : "Quản lý hồ sơ khách hàng B2C và B2B, lịch sử chăm sóc, hợp đồng, cuộc họp và cơ hội kinh doanh."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchCustomers()}
            disabled={loading}
          >
            <RefreshCw
              className={`size-4 mr-1.5 ${loading ? "animate-spin" : ""}`}
            />
            Làm mới
          </Button>
          <Button
            size="sm"
            className="bg-indigo-600 hover:bg-indigo-700 text-white"
            onClick={() => {
              setEditingCustomer(null);
              setModalDefaultType("b2b");
              setFormOpen(true);
            }}
          >
            <Building2 className="size-4 mr-1.5" />
            Thêm khách B2B
          </Button>
          <Button
            size="sm"
            className="bg-blue-600 hover:bg-blue-700 text-white"
            onClick={() => {
              setEditingCustomer(null);
              setModalDefaultType("b2c");
              setFormOpen(true);
            }}
          >
            <Plus className="size-4 mr-1.5" />
            Thêm khách B2C
          </Button>
        </div>
      </div>

      {/* Segment Switch Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSegment("all")}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
            segment === "all"
              ? "bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100"
              : "bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50"
          }`}
        >
          Tất cả ({(stats.totalB2B || 0) + (stats.totalB2C || 0)})
        </button>
        <button
          type="button"
          onClick={() => setSegment("b2b")}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 ${
            segment === "b2b"
              ? "bg-indigo-600 text-white border-indigo-600"
              : "bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800 hover:bg-indigo-50/50"
          }`}
        >
          <Building2 className="size-3.5" />
          Khách B2B ({stats.totalB2B || 0})
        </button>
        <button
          type="button"
          onClick={() => setSegment("b2c")}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 ${
            segment === "b2c"
              ? "bg-blue-600 text-white border-blue-600"
              : "bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800 hover:bg-blue-50/50"
          }`}
        >
          <Users className="size-3.5" />
          Khách B2C ({stats.totalB2C || 0})
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
            <span>{isB2BView ? "Tổng doanh nghiệp B2B" : "Tổng khách hàng"}</span>
            {isB2BView ? (
              <Building2 className="size-4 text-indigo-500" />
            ) : (
              <Users className="size-4 text-blue-500" />
            )}
          </div>
          <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 mt-1.5">
            {stats.total}
          </p>
          <p className="text-[11px] text-zinc-400 mt-0.5">
            {stats.totalB2B || 0} B2B · {stats.totalB2C || 0} B2C
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
            <span>Đang tư vấn</span>
            <MessageSquare className="size-4 text-sky-500" />
          </div>
          <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 mt-1.5">
            {stats.consulting}
          </p>
          <p className="text-[11px] text-zinc-400 mt-0.5">
            Cần theo dõi & báo giá
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
            <span>
              {isB2BView ? "Cuộc họp & Khiếu nại mở" : "VIP & Đã chốt"}
            </span>
            {isB2BView ? (
              <Calendar className="size-4 text-purple-500" />
            ) : (
              <Crown className="size-4 text-amber-500" />
            )}
          </div>
          <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 mt-1.5">
            {isB2BView
              ? (stats.upcomingMeetings || 0) + (stats.openComplaints || 0)
              : stats.vip + stats.booked}
          </p>
          <p className="text-[11px] text-zinc-400 mt-0.5">
            {isB2BView
              ? `${stats.upcomingMeetings || 0} lịch họp · ${stats.openComplaints || 0} khiếu nại mở`
              : `${stats.vip} VIP · ${stats.booked} Đã đặt`}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
            <span>Doanh thu Won</span>
            <TrendingUp className="size-4 text-emerald-500" />
          </div>
          <p
            className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1.5"
            title={formatVND(stats.totalWonValue)}
          >
            {formatShortVND(stats.totalWonValue)}
          </p>
          <p className="text-[11px] text-zinc-400 mt-0.5">Từ các cơ hội đã chốt</p>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="size-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên công ty, đại diện, MST, SĐT, email, mã B2B-/KH-..."
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-lg border border-input bg-background px-3 text-xs font-medium outline-none"
          >
            <option value="all">Tất cả trạng thái</option>
            {CUSTOMER_STATUSES.map((st) => (
              <option key={st.id} value={st.id}>
                {st.label}
              </option>
            ))}
          </select>

          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="h-9 rounded-lg border border-input bg-background px-3 text-xs font-medium outline-none"
          >
            <option value="all">Tất cả nguồn</option>
            {allSources.map((src) => (
              <option key={src} value={src}>
                {src}
              </option>
            ))}
          </select>

          <select
            value={ownerFilter}
            onChange={(e) => setOwnerFilter(e.target.value)}
            className="h-9 rounded-lg border border-input bg-background px-3 text-xs font-medium outline-none"
          >
            <option value="all">Tất cả phụ trách</option>
            {owners.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-sm text-rose-600 dark:text-rose-400">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-zinc-50/80 dark:bg-zinc-950/50 border-b border-zinc-200 dark:border-zinc-800 text-xs uppercase tracking-wider text-zinc-500">
              <tr>
                <th className="py-3 px-4 font-semibold">Khách hàng / Doanh nghiệp</th>
                <th className="py-3 px-4 font-semibold">Liên hệ</th>
                <th className="py-3 px-4 font-semibold">Trạng thái & Nguồn</th>
                <th className="py-3 px-4 font-semibold">Nghiệp vụ CRM</th>
                <th className="py-3 px-4 font-semibold">Cơ hội / LTV</th>
                <th className="py-3 px-4 font-semibold">Phụ trách</th>
                <th className="py-3 px-4 font-semibold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {loading && customers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-zinc-400">
                    Đang tải danh sách khách hàng...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center">
                    <p className="text-zinc-500 font-medium">
                      Không tìm thấy khách hàng nào phù hợp.
                    </p>
                    <p className="text-xs text-zinc-400 mt-1">
                      Thử xóa bộ lọc hoặc bấm &quot;Thêm khách B2B&quot; / &quot;Thêm khách B2C&quot; để tạo hồ sơ mới.
                    </p>
                  </td>
                </tr>
              ) : (
                customers.map((c) => {
                  const statusMeta =
                    CUSTOMER_STATUS_MAP[c.status] || CUSTOMER_STATUS_MAP.new;
                  const isB2B = c.customer_type === "b2b";
                  const displayName = getCustomerDisplayName(c);

                  return (
                    <tr
                      key={c.id}
                      className="hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 transition-colors group"
                    >
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => router.push(`/sales/customers/${c.id}`)}
                          className="text-left flex items-center gap-3"
                        >
                          <div
                            className={`size-9 rounded-full font-semibold text-xs flex items-center justify-center shrink-0 ${
                              isB2B
                                ? "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400"
                                : "bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400"
                            }`}
                          >
                            {isB2B ? (
                              <Building2 className="size-4" />
                            ) : (
                              displayName.slice(0, 1).toUpperCase()
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-blue-600 transition-colors">
                                {displayName}
                              </span>
                              <Badge
                                variant="outline"
                                className={`text-[10px] py-0 px-1.5 ${
                                  isB2B
                                    ? "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800"
                                    : "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800"
                                }`}
                              >
                                {isB2B ? "B2B" : "B2C"}
                              </Badge>
                            </div>
                            {isB2B && c.representative_name && (
                              <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                                ĐD: {c.representative_name}
                                {c.representative_title
                                  ? ` · ${c.representative_title}`
                                  : ""}
                              </div>
                            )}
                            <div className="text-[11px] text-zinc-400 flex items-center gap-2">
                              <span className="font-mono">{c.code}</span>
                              {isB2B && c.tax_code && (
                                <>
                                  <span>·</span>
                                  <span>MST: {c.tax_code}</span>
                                </>
                              )}
                              <span>·</span>
                              <span>
                                {formatRelativeInteraction(
                                  c.last_interaction_at
                                )}
                              </span>
                            </div>
                          </div>
                        </button>
                      </td>

                      <td className="py-3.5 px-4 text-xs space-y-1">
                        <div className="flex items-center gap-1.5 text-zinc-800 dark:text-zinc-200 font-medium">
                          <Phone className="size-3 text-zinc-400" />
                          {c.phone}
                        </div>
                        {c.email && (
                          <div className="flex items-center gap-1.5 text-zinc-500 truncate max-w-[190px]">
                            <Mail className="size-3 text-zinc-400 shrink-0" />
                            <span className="truncate">{c.email}</span>
                          </div>
                        )}
                        {c.city && (
                          <div className="flex items-center gap-1.5 text-zinc-400">
                            <MapPin className="size-3 shrink-0" />
                            <span>{c.city}</span>
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex flex-col items-start gap-1.5">
                          <Badge
                            variant="outline"
                            className={`text-[11px] font-medium ${statusMeta.badgeClass}`}
                          >
                            <span
                              className={`size-1.5 rounded-full mr-1.5 ${statusMeta.dotClass}`}
                            />
                            {statusMeta.label}
                          </Badge>
                          <span className="text-[11px] text-zinc-500">
                            Nguồn: {c.source}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1.5 text-[11px]">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300">
                            <FileText className="size-3" />
                            {(c.documents || []).length} link
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-50/70 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300">
                            <Calendar className="size-3" />
                            {c.meetings_count || 0} họp
                          </span>
                          {(c.open_complaints_count || 0) > 0 && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 font-medium">
                              <AlertTriangle className="size-3" />
                              {c.open_complaints_count} KN
                            </span>
                          )}
                          {(c.open_tasks_count || 0) > 0 && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300">
                              <CheckSquare className="size-3" />
                              {c.open_tasks_count} task
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-xs">
                        <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                          {Number(c.total_won_value || 0) > 0
                            ? formatVND(c.total_won_value)
                            : "0 ₫"}
                        </div>
                        <div className="text-[11px] text-zinc-500 mt-0.5">
                          {c.deals_count || 0} deals ({c.open_deals_count || 0}{" "}
                          đang mở)
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        {c.owner_name ? (
                          <div className="flex items-center gap-2">
                            <Avatar className="size-6">
                              <AvatarImage src={c.owner_avatar || undefined} />
                              <AvatarFallback className="text-[10px]">
                                {c.owner_name.slice(0, 1)}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate max-w-[120px]">
                              {c.owner_name}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-zinc-400">Chưa gán</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            title="Xem chi tiết 360°"
                            onClick={() =>
                              router.push(`/sales/customers/${c.id}`)
                            }
                          >
                            <Eye className="size-4 text-zinc-500" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            title="Chỉnh sửa"
                            onClick={() => {
                              setEditingCustomer(c);
                              setFormOpen(true);
                            }}
                          >
                            <Pencil className="size-4 text-blue-600" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            title="Xóa"
                            onClick={() => setDeletingCustomer(c)}
                          >
                            <Trash2 className="size-4 text-rose-500" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      <CustomerFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        customer={editingCustomer}
        owners={owners}
        defaultCustomerType={modalDefaultType}
        onSaved={() => fetchCustomers()}
      />

      {/* Delete Confirm */}
      <ConfirmDialog
        open={Boolean(deletingCustomer)}
        onOpenChange={(open) => !open && setDeletingCustomer(null)}
        title={`Xóa khách hàng ${
          deletingCustomer?.customer_type === "b2b" ? "B2B" : "B2C"
        }?`}
        description={
          <span>
            Bạn có chắc muốn xóa hồ sơ khách hàng{" "}
            <strong>
              {deletingCustomer ? getCustomerDisplayName(deletingCustomer) : ""}
            </strong>{" "}
            ({deletingCustomer?.code})? Các cơ hội liên quan sẽ được giữ lại nhưng bỏ liên kết khách hàng này.
          </span>
        }
        confirmText="Xóa khách hàng"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
