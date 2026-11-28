"use client";

import React from "react";
import Link from "next/link";
import { Eye, Pencil, Trash2, MapPin, Users, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DealRecord } from "@/lib/db";
import {
  DEAL_STAGE_MAP,
  formatDateVi,
  formatVND,
  getDaysSince,
} from "@/lib/sales-constants";

interface DealsTableViewProps {
  deals: DealRecord[];
  onOpenDeal: (dealId: string) => void;
  onEditDeal: (deal: DealRecord) => void;
  onDeleteDeal: (deal: DealRecord) => void;
}

export function DealsTableView({
  deals,
  onOpenDeal,
  onEditDeal,
  onDeleteDeal,
}: DealsTableViewProps) {
  return (
    <div className="rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-zinc-50/80 dark:bg-zinc-950/50 border-b border-zinc-200 dark:border-zinc-800 text-xs uppercase tracking-wider text-zinc-500">
            <tr>
              <th className="py-3 px-4 font-semibold">Cơ hội / Gói tour</th>
              <th className="py-3 px-4 font-semibold">Khách hàng B2C</th>
              <th className="py-3 px-4 font-semibold">Giai đoạn</th>
              <th className="py-3 px-4 font-semibold">Giá trị</th>
              <th className="py-3 px-4 font-semibold">Ngày chốt / Khởi hành</th>
              <th className="py-3 px-4 font-semibold">Phụ trách</th>
              <th className="py-3 px-4 font-semibold text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {deals.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-zinc-400">
                  Không có cơ hội nào phù hợp với bộ lọc.
                </td>
              </tr>
            ) : (
              deals.map((deal) => {
                const st = DEAL_STAGE_MAP[deal.stage] || DEAL_STAGE_MAP.new;
                const daysIdle = getDaysSince(deal.last_interaction_at);
                const isStale =
                  deal.stage !== "won" && deal.stage !== "lost" && daysIdle >= 7;

                return (
                  <tr
                    key={deal.id}
                    className="hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => onOpenDeal(deal.id)}
                        className="text-left group"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-mono text-zinc-400">
                            {deal.code}
                          </span>
                          {isStale && (
                            <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-rose-50 text-rose-600">
                              <AlertCircle className="size-3" />
                              {daysIdle}d
                            </span>
                          )}
                        </div>
                        <div className="font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-blue-600 transition-colors line-clamp-1">
                          {deal.title}
                        </div>
                        <div className="flex items-center gap-3 text-[11px] text-zinc-500 mt-0.5">
                          {deal.destination && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="size-3" />
                              {deal.destination}
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1">
                            <Users className="size-3" />
                            {deal.pax_count} khách
                          </span>
                        </div>
                      </button>
                    </td>

                    <td className="py-3.5 px-4 text-xs">
                      {deal.customer_id && deal.customer_name ? (
                        <Link
                          href={`/sales/customers/${deal.customer_id}`}
                          className="hover:underline text-blue-600 dark:text-blue-400 font-medium block"
                        >
                          {deal.customer_name}
                          {deal.customer_phone && (
                            <span className="block text-[11px] text-zinc-400 font-normal">
                              {deal.customer_phone}
                            </span>
                          )}
                        </Link>
                      ) : (
                        <span className="text-zinc-400">Chưa gắn khách hàng</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <Badge
                        variant="outline"
                        className={`text-[11px] font-medium ${st.badgeClass}`}
                      >
                        <span
                          className={`size-1.5 rounded-full mr-1.5 ${st.dotClass}`}
                        />
                        {st.title} ({deal.probability}%)
                      </Badge>
                    </td>

                    <td className="py-3.5 px-4 font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                      {formatVND(deal.value_vnd)}
                    </td>

                    <td className="py-3.5 px-4 text-xs text-zinc-600 dark:text-zinc-300">
                      <div>Chốt: {formatDateVi(deal.expected_close_date)}</div>
                      {deal.travel_date && (
                        <div className="text-[11px] text-zinc-400">
                          Đi tour: {formatDateVi(deal.travel_date)}
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      {deal.owner_name ? (
                        <div className="flex items-center gap-2">
                          <Avatar className="size-6">
                            <AvatarImage src={deal.owner_avatar || undefined} />
                            <AvatarFallback className="text-[10px]">
                              {deal.owner_name.slice(0, 1)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate max-w-[110px]">
                            {deal.owner_name}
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
                          title="Xem chi tiết"
                          onClick={() => onOpenDeal(deal.id)}
                        >
                          <Eye className="size-4 text-zinc-500" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          title="Chỉnh sửa"
                          onClick={() => onEditDeal(deal)}
                        >
                          <Pencil className="size-4 text-blue-600" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          title="Xóa"
                          onClick={() => onDeleteDeal(deal)}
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
  );
}
