"use client";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { KanbanColumn } from "./KanbanBoard";

interface DealsTableViewProps {
  columns: KanbanColumn[];
  onOpenDeal: (dealId: string) => void;
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value);
};

export function DealsTableView({ columns, onOpenDeal }: DealsTableViewProps) {
  // Flatten all deals with their column info
  const allDeals = columns.flatMap((col) => 
    col.deals.map((deal) => ({ ...deal, stageName: col.title, prob: col.prob }))
  );

  return (
    <div className="border dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-950 shadow-sm overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-zinc-50/50 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800">
            <TableHead className="font-semibold text-zinc-600 dark:text-zinc-300">Tên Deal & Khách hàng</TableHead>
            <TableHead className="font-semibold text-zinc-600 dark:text-zinc-300 text-right">Giá trị</TableHead>
            <TableHead className="font-semibold text-zinc-600 dark:text-zinc-300">Giai đoạn</TableHead>
            <TableHead className="font-semibold text-zinc-600 dark:text-zinc-300 text-center">Xác suất</TableHead>
            <TableHead className="font-semibold text-zinc-600 dark:text-zinc-300">Phụ trách</TableHead>
            <TableHead className="font-semibold text-zinc-600 dark:text-zinc-300">Ngày tạo</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {allDeals.length > 0 ? (
            allDeals.map((deal) => (
              <TableRow 
                key={deal.id} 
                className="border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900/50 cursor-pointer"
                onClick={() => onOpenDeal(deal.id)}
              >
                <TableCell>
                  <div className="font-medium text-zinc-900 dark:text-zinc-100">{deal.name}</div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">{deal.company}</div>
                </TableCell>
                <TableCell className="text-right font-medium text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(deal.value)}
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    {deal.stageName}
                  </Badge>
                </TableCell>
                <TableCell className="text-center">
                  <Badge variant="secondary" className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                    {deal.prob}%
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Avatar className="h-6 w-6">
                      <AvatarFallback className="text-[10px] bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400">
                        {deal.avatar}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm text-zinc-600 dark:text-zinc-300">{deal.owner}</span>
                  </div>
                </TableCell>
                <TableCell className="text-xs text-zinc-500 dark:text-zinc-400">
                  {deal.date}
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={6} className="h-24 text-center text-zinc-500">
                Không có dữ liệu
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
