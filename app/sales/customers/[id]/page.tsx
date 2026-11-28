"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Plus,
  Briefcase,
  TrendingUp,
  Calendar,
  MapPin,
  Users,
  ExternalLink,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ProfileSidebar } from "@/components/customers/ProfileSidebar";
import { ActivityTimeline } from "@/components/customers/ActivityTimeline";
import { FloatingEmailComposer } from "@/components/customers/FloatingEmailComposer";
import { CustomerFormModal } from "@/components/customers/CustomerFormModal";
import { DealFormModal } from "@/components/deals/DealFormModal";
import {
  CustomerRecord,
  DealRecord,
  SalesActivityRecord,
  SalesOwner,
} from "@/lib/db";
import {
  DEAL_STAGE_MAP,
  formatDateVi,
  formatVND,
} from "@/lib/sales-constants";

export default function CustomerDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const customerId = params?.id || "";

  const [customer, setCustomer] = useState<CustomerRecord | null>(null);
  const [deals, setDeals] = useState<DealRecord[]>([]);
  const [activities, setActivities] = useState<SalesActivityRecord[]>([]);
  const [owners, setOwners] = useState<SalesOwner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeTab, setActiveTab] = useState<"timeline" | "deals">("timeline");
  const [quickLogType, setQuickLogType] = useState<"note" | "call" | "zalo">("note");
  const [emailOpen, setEmailOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [dealModalOpen, setDealModalOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchCustomerDetail = useCallback(async () => {
    if (!customerId) return;
    try {
      setLoading(true);
      setError("");
      const res = await fetch(`/api/customers/${customerId}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể tải thông tin khách hàng.");
        return;
      }
      setCustomer(data.customer);
      setDeals(data.deals || []);
      setActivities(data.activities || []);
      setOwners(data.owners || []);
    } catch (err) {
      console.error(err);
      setError("Lỗi kết nối máy chủ.");
    } finally {
      setLoading(false);
    }
  }, [customerId]);

  useEffect(() => {
    fetchCustomerDetail();
  }, [fetchCustomerDetail]);

  const handleDeleteCustomer = async () => {
    if (!customer) return;
    try {
      setDeleting(true);
      const res = await fetch(`/api/customers/${customer.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Không thể xóa khách hàng.");
        return;
      }
      router.push("/sales/customers");
    } catch (err) {
      console.error(err);
      setError("Không thể kết nối máy chủ.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="flex flex-col flex-1 min-w-0 h-full bg-zinc-50/50 dark:bg-zinc-950/50">
      <Header />

      <div className="flex-1 p-6 md:p-8 overflow-y-auto">
        <div className="max-w-[1400px] mx-auto space-y-6">
          {/* Breadcrumb & Top Actions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push("/sales/customers")}
              >
                <ArrowLeft className="size-4 mr-1.5" />
                Khách hàng B2C
              </Button>
              {customer && (
                <span className="text-xs text-zinc-400 font-mono">
                  / {customer.code}
                </span>
              )}
            </div>

            {customer && (
              <Button
                size="sm"
                className="bg-emerald-600 hover:bg-emerald-700 text-white"
                onClick={() => setDealModalOpen(true)}
              >
                <Plus className="size-4 mr-1.5" />
                Tạo Cơ hội cho khách này
              </Button>
            )}
          </div>

          {loading ? (
            <div className="py-16 text-center text-sm text-zinc-400">
              Đang tải hồ sơ khách hàng...
            </div>
          ) : error || !customer ? (
            <Card className="p-8 text-center space-y-3">
              <p className="text-sm text-rose-600 font-medium">
                {error || "Không tìm thấy hồ sơ khách hàng."}
              </p>
              <div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => router.push("/sales/customers")}
                >
                  Quay lại danh sách
                </Button>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Sidebar */}
              <div className="lg:col-span-4">
                <ProfileSidebar
                  customer={customer}
                  onEdit={() => setEditOpen(true)}
                  onDelete={() => setDeleteConfirmOpen(true)}
                  onOpenEmail={() => setEmailOpen(true)}
                  onQuickLogType={(t) => {
                    setQuickLogType(t);
                    setActiveTab("timeline");
                  }}
                />
              </div>

              {/* Right 360 Workspace */}
              <div className="lg:col-span-8 space-y-6">
                {/* Summary KPI Row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Card className="p-4 bg-white dark:bg-zinc-900 border-zinc-200/80 dark:border-zinc-800">
                    <div className="flex items-center justify-between text-xs text-zinc-500">
                      <span>Tổng doanh thu Won</span>
                      <TrendingUp className="size-4 text-emerald-500" />
                    </div>
                    <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                      {formatVND(customer.total_won_value)}
                    </p>
                  </Card>

                  <Card className="p-4 bg-white dark:bg-zinc-900 border-zinc-200/80 dark:border-zinc-800">
                    <div className="flex items-center justify-between text-xs text-zinc-500">
                      <span>Cơ hội đang mở</span>
                      <Briefcase className="size-4 text-blue-500" />
                    </div>
                    <p className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mt-1">
                      {customer.open_deals_count || 0}
                    </p>
                  </Card>

                  <Card className="p-4 bg-white dark:bg-zinc-900 border-zinc-200/80 dark:border-zinc-800">
                    <div className="flex items-center justify-between text-xs text-zinc-500">
                      <span>Tổng giá trị Pipeline</span>
                      <Briefcase className="size-4 text-amber-500" />
                    </div>
                    <p className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mt-1">
                      {formatVND(customer.total_pipeline_value)}
                    </p>
                  </Card>
                </div>

                {/* Main Tabs */}
                <Card className="p-5 bg-white dark:bg-zinc-900 border-zinc-200/80 dark:border-zinc-800">
                  <Tabs
                    value={activeTab}
                    onValueChange={(val) =>
                      setActiveTab(val as "timeline" | "deals")
                    }
                  >
                    <TabsList className="mb-4">
                      <TabsTrigger value="timeline">
                        Lịch sử tương tác ({activities.length})
                      </TabsTrigger>
                      <TabsTrigger value="deals">
                        Cơ hội / Deals ({deals.length})
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="timeline">
                      <ActivityTimeline
                        customerId={customer.id}
                        activities={activities}
                        selectedType={quickLogType}
                        onActivityAdded={fetchCustomerDetail}
                      />
                    </TabsContent>

                    <TabsContent value="deals" className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                          Danh sách cơ hội gắn với {customer.full_name}
                        </span>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setDealModalOpen(true)}
                        >
                          <Plus className="size-3.5 mr-1.5" />
                          Thêm cơ hội
                        </Button>
                      </div>

                      {deals.length === 0 ? (
                        <div className="py-10 text-center text-xs text-zinc-400 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
                          Khách hàng này chưa có cơ hội (Deal) nào. Bấm &quot;Thêm cơ hội&quot; để tạo báo giá tour.
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {deals.map((d) => {
                            const st =
                              DEAL_STAGE_MAP[d.stage] || DEAL_STAGE_MAP.new;
                            return (
                              <Link
                                key={d.id}
                                href={`/sales/deals/${d.id}`}
                                className="block p-4 rounded-xl border border-zinc-200/80 dark:border-zinc-800 hover:border-blue-400 hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40 transition-all"
                              >
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                  <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                      <span className="text-xs font-mono text-zinc-400">
                                        {d.code}
                                      </span>
                                      <Badge
                                        variant="outline"
                                        className={`text-[11px] ${st.badgeClass}`}
                                      >
                                        {st.title} ({d.probability}%)
                                      </Badge>
                                    </div>
                                    <h4 className="font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                                      {d.title}
                                      <ExternalLink className="size-3.5 text-zinc-400" />
                                    </h4>
                                  </div>

                                  <div className="text-left sm:text-right">
                                    <div className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                                      {formatVND(d.value_vnd)}
                                    </div>
                                    <div className="text-[11px] text-zinc-400">
                                      Chốt dự kiến: {formatDateVi(d.expected_close_date)}
                                    </div>
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-4 mt-2.5 text-xs text-zinc-500">
                                  {d.destination && (
                                    <span className="inline-flex items-center gap-1">
                                      <MapPin className="size-3.5 text-zinc-400" />
                                      {d.destination}
                                    </span>
                                  )}
                                  <span className="inline-flex items-center gap-1">
                                    <Users className="size-3.5 text-zinc-400" />
                                    {d.pax_count} khách
                                  </span>
                                  {d.travel_date && (
                                    <span className="inline-flex items-center gap-1">
                                      <Calendar className="size-3.5 text-zinc-400" />
                                      Khởi hành: {formatDateVi(d.travel_date)}
                                    </span>
                                  )}
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </TabsContent>
                  </Tabs>
                </Card>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {customer && (
        <>
          <CustomerFormModal
            open={editOpen}
            onClose={() => setEditOpen(false)}
            customer={customer}
            owners={owners}
            onSaved={() => fetchCustomerDetail()}
          />

          <DealFormModal
            open={dealModalOpen}
            onClose={() => setDealModalOpen(false)}
            customers={[
              {
                id: customer.id,
                code: customer.code,
                full_name: customer.full_name,
                phone: customer.phone,
                email: customer.email,
              },
            ]}
            owners={owners}
            defaultCustomerId={customer.id}
            onSaved={() => {
              fetchCustomerDetail();
              setActiveTab("deals");
            }}
          />

          <FloatingEmailComposer
            open={emailOpen}
            onClose={() => setEmailOpen(false)}
            customer={customer}
            onSent={fetchCustomerDetail}
          />

          <ConfirmDialog
            open={deleteConfirmOpen}
            onOpenChange={setDeleteConfirmOpen}
            title="Xóa khách hàng B2C?"
            description={
              <span>
                Bạn có chắc muốn xóa hồ sơ <strong>{customer.full_name}</strong>{" "}
                ({customer.code})? Hành động này không thể hoàn tác.
              </span>
            }
            confirmText="Xóa hồ sơ"
            loading={deleting}
            onConfirm={handleDeleteCustomer}
          />
        </>
      )}
    </div>
  );
}
