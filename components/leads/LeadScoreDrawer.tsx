"use client";

import { X, CheckCircle2, AlertCircle, Plus, Minus, Flame } from "lucide-react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface LeadScoreDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  leadId: string | null;
}

// Mock details for score criteria
const scoreDetails = {
  total: 85,
  status: "Hot",
  lastUpdated: "2 giờ trước",
  positive: [
    { rule: "Chức danh: Giám đốc/CEO", points: 20, time: "Hôm qua, 14:30" },
    { rule: "Vào trang Pricing (> 3 phút)", points: 20, time: "Hôm nay, 09:15" },
    { rule: "Đăng ký nhận Newsletter", points: 15, time: "3 ngày trước" },
    { rule: "Công ty thuộc ngành mục tiêu (SaaS)", points: 20, time: "Hôm qua, 14:30" },
    { rule: "Mở Email Marketing (> 2 lần)", points: 10, time: "Hôm nay, 10:00" },
  ],
  negative: [
    { rule: "Sử dụng Email cá nhân (@gmail.com)", points: -10, time: "Hôm qua, 14:30" },
    { rule: "Vào trang Tuyển dụng (Careers)", points: -50, time: "Chưa kích hoạt", inactive: true },
    { rule: "Không tương tác qua điện thoại", points: -5, time: "Hôm nay, 11:00" },
  ]
};

export function LeadScoreDrawer({ isOpen, onClose, leadId }: LeadScoreDrawerProps) {
  if (!leadId) return null;

  return (
    <Drawer open={isOpen} onOpenChange={(open) => !open && onClose()} direction="right">
      <DrawerContent className="w-[400px] h-full rounded-t-none border-l dark:border-zinc-800 bg-white dark:bg-zinc-950 mt-0 sm:max-w-md ml-auto">
        <DrawerHeader className="border-b dark:border-zinc-800 pb-6 text-left">
          <div className="flex justify-between items-start">
            <div>
              <DrawerTitle className="text-xl font-bold flex items-center gap-2">
                Chi tiết Điểm Tiềm Năng
                <Badge className="bg-red-50 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800 ml-2">
                  <Flame className="h-3 w-3 mr-1" /> {scoreDetails.status}
                </Badge>
              </DrawerTitle>
              <DrawerDescription className="mt-1.5">
                Lead: <span className="font-medium text-zinc-900 dark:text-zinc-100">{leadId}</span>
              </DrawerDescription>
            </div>
            <DrawerClose asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-500">
                <X className="h-4 w-4" />
              </Button>
            </DrawerClose>
          </div>
          
          <div className="mt-6 flex flex-col items-center justify-center p-6 bg-zinc-50 dark:bg-zinc-900/50 rounded-xl border border-zinc-100 dark:border-zinc-800">
            <div className="text-5xl font-black text-zinc-900 dark:text-zinc-50">{scoreDetails.total}</div>
            <div className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mt-2">Tổng điểm hiện tại</div>
            <div className="text-xs text-zinc-400 mt-1">Cập nhật lúc: {scoreDetails.lastUpdated}</div>
          </div>
        </DrawerHeader>

        <div className="flex-1 overflow-y-auto p-4 px-6 space-y-6">
          {/* Positive Scoring */}
          <div>
            <h4 className="flex items-center gap-2 font-semibold text-emerald-600 dark:text-emerald-400 mb-3">
              <CheckCircle2 className="h-4 w-4" /> Tiêu chí cộng điểm
            </h4>
            <div className="space-y-3">
              {scoreDetails.positive.map((item, idx) => (
                <div key={idx} className="flex items-start justify-between bg-white dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 p-3 rounded-lg shadow-sm">
                  <div>
                    <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{item.rule}</div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">{item.time}</div>
                  </div>
                  <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800 whitespace-nowrap">
                    <Plus className="h-3 w-3 mr-0.5" /> {item.points}
                  </Badge>
                </div>
              ))}
            </div>
          </div>

          {/* Negative Scoring */}
          <div>
            <h4 className="flex items-center gap-2 font-semibold text-red-600 dark:text-red-400 mb-3">
              <AlertCircle className="h-4 w-4" /> Tiêu chí trừ điểm
            </h4>
            <div className="space-y-3">
              {scoreDetails.negative.map((item, idx) => (
                <div key={idx} className={`flex items-start justify-between border p-3 rounded-lg ${item.inactive ? 'bg-zinc-50/50 border-zinc-100/50 dark:bg-zinc-900/20 dark:border-zinc-800/50 opacity-60' : 'bg-white dark:bg-zinc-950 border-zinc-100 dark:border-zinc-800 shadow-sm'}`}>
                  <div>
                    <div className={`text-sm font-medium ${item.inactive ? 'text-zinc-500' : 'text-zinc-900 dark:text-zinc-100'}`}>{item.rule}</div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">{item.time}</div>
                  </div>
                  <Badge variant="outline" className={`whitespace-nowrap ${item.inactive ? 'bg-zinc-100 text-zinc-400 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-500 dark:border-zinc-700' : 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800'}`}>
                    <Minus className="h-3 w-3 mr-0.5" /> {Math.abs(item.points)}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <DrawerFooter className="border-t dark:border-zinc-800 pt-4">
          <Button variant="outline" className="w-full">Thiết lập lại trọng số Score</Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
