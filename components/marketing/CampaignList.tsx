"use client";

import { useState } from "react";
import { Search, Plus, Filter, MoreHorizontal, TrendingUp, BarChart2, Activity } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { CreateCampaignModal } from "./CreateCampaignModal";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

const campaigns = [
  {
    id: "CP-001",
    name: "Khuyến mãi Q4 2026",
    channel: "Facebook Ads",
    status: "active",
    budget: 50000000,
    cost: 32000000,
    targetLeads: 500,
    actualLeads: 350,
    startDate: "01/10/2026",
  },
  {
    id: "CP-002",
    name: "Email Nurturing - B2B",
    channel: "Email Marketing",
    status: "active",
    budget: 5000000,
    cost: 1500000,
    targetLeads: 200,
    actualLeads: 180,
    startDate: "15/09/2026",
  },
  {
    id: "CP-003",
    name: "Ra mắt tính năng AI",
    channel: "Google Ads",
    status: "draft",
    budget: 30000000,
    cost: 0,
    targetLeads: 400,
    actualLeads: 0,
    startDate: "Dự kiến 01/11/2026",
  },
  {
    id: "CP-004",
    name: "Sự kiện Tech Summit 2026",
    channel: "Event / Landing Page",
    status: "completed",
    budget: 100000000,
    cost: 105000000,
    targetLeads: 1000,
    actualLeads: 1200,
    startDate: "10/08/2026",
  },
];

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value);
};

export function CampaignList() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Toolbar */}
      <div className="p-6 pb-0 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shrink-0">
        <div className="flex items-center gap-2 flex-1 w-full md:max-w-md">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <Input 
              placeholder="Tìm kiếm chiến dịch..." 
              className="pl-9 bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800"
            />
          </div>
          <Button variant="outline" className="shrink-0 bg-white dark:bg-zinc-950">
            <Filter className="h-4 w-4 mr-2" /> Lọc
          </Button>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white shrink-0">
          <Plus className="h-4 w-4 mr-2" /> Tạo Chiến Dịch
        </Button>
      </div>

      {/* Stats Overview */}
      <div className="px-6 py-6 grid grid-cols-1 md:grid-cols-4 gap-4 shrink-0">
        <div className="bg-white dark:bg-zinc-950 border dark:border-zinc-800 rounded-xl p-4 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-sm text-zinc-500 mb-1">Đang chạy (Active)</div>
            <div className="text-2xl font-bold dark:text-zinc-50">2</div>
          </div>
          <div className="h-10 w-10 rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
            <Activity className="h-5 w-5" />
          </div>
        </div>
        <div className="bg-white dark:bg-zinc-950 border dark:border-zinc-800 rounded-xl p-4 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-sm text-zinc-500 mb-1">Tổng chi phí (Tháng này)</div>
            <div className="text-2xl font-bold dark:text-zinc-50">33.5M ₫</div>
          </div>
          <div className="h-10 w-10 rounded-full bg-orange-50 dark:bg-orange-900/30 flex items-center justify-center text-orange-600 dark:text-orange-400">
            <TrendingUp className="h-5 w-5" />
          </div>
        </div>
        <div className="bg-white dark:bg-zinc-950 border dark:border-zinc-800 rounded-xl p-4 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-sm text-zinc-500 mb-1">Tổng Leads thu được</div>
            <div className="text-2xl font-bold dark:text-zinc-50">530</div>
          </div>
          <div className="h-10 w-10 rounded-full bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <BarChart2 className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Table Area */}
      <div className="flex-1 px-6 pb-6 overflow-y-auto">
        <div className="border dark:border-zinc-800 rounded-xl bg-white dark:bg-zinc-950 shadow-sm">
          <Table>
            <TableHeader>
              <TableRow className="bg-zinc-50/50 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800">
                <TableHead className="font-semibold text-zinc-600 dark:text-zinc-300 w-[250px]">Tên chiến dịch</TableHead>
                <TableHead className="font-semibold text-zinc-600 dark:text-zinc-300">Trạng thái</TableHead>
                <TableHead className="font-semibold text-zinc-600 dark:text-zinc-300">Ngân sách vs Chi phí</TableHead>
                <TableHead className="font-semibold text-zinc-600 dark:text-zinc-300">Mục tiêu vs Thực tế (Leads)</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {campaigns.map((camp) => {
                const budgetPercent = camp.budget > 0 ? (camp.cost / camp.budget) * 100 : 0;
                const leadPercent = camp.targetLeads > 0 ? (camp.actualLeads / camp.targetLeads) * 100 : 0;
                const isOverBudget = camp.cost > camp.budget;

                return (
                  <TableRow key={camp.id} className="border-zinc-100 dark:border-zinc-800 group hover:bg-zinc-50 dark:hover:bg-zinc-900/50">
                    <TableCell>
                      <div className="font-semibold text-zinc-900 dark:text-zinc-100 mb-1">{camp.name}</div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 flex gap-2">
                        <span>{camp.channel}</span> • <span>Từ {camp.startDate}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {camp.status === "active" && <Badge className="bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800">Đang chạy</Badge>}
                      {camp.status === "draft" && <Badge variant="outline" className="text-zinc-500">Bản nháp</Badge>}
                      {camp.status === "completed" && <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800">Đã hoàn thành</Badge>}
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1.5 w-full max-w-[200px]">
                        <div className="flex justify-between text-xs">
                          <span className={isOverBudget ? "text-red-500 font-medium" : "text-zinc-600 dark:text-zinc-300"}>{formatCurrency(camp.cost)}</span>
                          <span className="text-zinc-400">{formatCurrency(camp.budget)}</span>
                        </div>
                        <Progress value={budgetPercent > 100 ? 100 : budgetPercent} className={`h-1.5 ${isOverBudget ? "[&>div]:bg-red-500" : "[&>div]:bg-blue-500"}`} />
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1.5 w-full max-w-[200px]">
                        <div className="flex justify-between text-xs">
                          <span className="font-medium text-emerald-600 dark:text-emerald-400">{camp.actualLeads} Leads</span>
                          <span className="text-zinc-400">Mục tiêu: {camp.targetLeads}</span>
                        </div>
                        <Progress value={leadPercent > 100 ? 100 : leadPercent} className="h-1.5 [&>div]:bg-emerald-500" />
                      </div>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger className="inline-flex items-center justify-center rounded-lg text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 h-8 w-8 text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity">
                          <MoreHorizontal className="h-4 w-4" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>Chỉnh sửa</DropdownMenuItem>
                          <DropdownMenuItem>Tạm dừng</DropdownMenuItem>
                          <DropdownMenuItem>Xem báo cáo</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>

      <CreateCampaignModal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} />
    </div>
  );
}
