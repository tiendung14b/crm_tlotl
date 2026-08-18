"use client";

import { Search, Plus, Upload, Filter, UserCog } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

interface LeadToolbarProps {
  onOpenAddModal: () => void;
}

export function LeadToolbar({ onOpenAddModal }: LeadToolbarProps) {
  return (
    <div className="flex flex-col gap-4 mb-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight dark:text-zinc-50">Danh sách Lead</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Quản lý và theo dõi khách hàng tiềm năng.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="hidden sm:flex dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800">
            <Upload className="mr-2 h-4 w-4" />
            Import Excel
          </Button>
          <Button variant="outline" size="sm" className="hidden sm:flex dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800">
            <UserCog className="mr-2 h-4 w-4" />
            Tự động phân bổ
          </Button>
          <Button size="sm" onClick={onOpenAddModal} className="bg-blue-600 hover:bg-blue-700 text-white">
            <Plus className="mr-2 h-4 w-4" />
            Tạo Lead Mới
          </Button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-2">
        <div className="relative flex-1 w-full sm:max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-400" />
          <Input
            placeholder="Tìm theo tên, SĐT, Email..."
            className="pl-9 bg-white dark:bg-zinc-950 dark:border-zinc-800 h-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <Select defaultValue="all">
            <SelectTrigger className="w-[130px] h-9 bg-white dark:bg-zinc-950 dark:border-zinc-800">
              <SelectValue placeholder="Nguồn Lead" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả Nguồn</SelectItem>
              <SelectItem value="web">Web form</SelectItem>
              <SelectItem value="chat">Chatbot</SelectItem>
              <SelectItem value="import">Import</SelectItem>
              <SelectItem value="manual">Nhập tay</SelectItem>
            </SelectContent>
          </Select>

          <Select defaultValue="all">
            <SelectTrigger className="w-[120px] h-9 bg-white dark:bg-zinc-950 dark:border-zinc-800">
              <SelectValue placeholder="Lead Score" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Mọi độ ấm</SelectItem>
              <SelectItem value="hot">Hot (80+)</SelectItem>
              <SelectItem value="warm">Warm (50-79)</SelectItem>
              <SelectItem value="cold">Cold (0-49)</SelectItem>
            </SelectContent>
          </Select>

          <Select defaultValue="all">
            <SelectTrigger className="w-[130px] h-9 bg-white dark:bg-zinc-950 dark:border-zinc-800">
              <SelectValue placeholder="Trạng thái SLA" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Mọi SLA</SelectItem>
              <SelectItem value="safe">An toàn</SelectItem>
              <SelectItem value="warning">Sắp hết hạn</SelectItem>
              <SelectItem value="overdue">Quá hạn</SelectItem>
            </SelectContent>
          </Select>
          
          <Button variant="ghost" size="sm" className="h-9 px-2 text-zinc-500 dark:hover:bg-zinc-800">
            <Filter className="h-4 w-4 mr-1" />
            Thêm bộ lọc
          </Button>
        </div>
      </div>
      
      {/* Active Filters */}
      <div className="flex items-center gap-2">
        <Badge variant="secondary" className="font-normal text-xs bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400 cursor-pointer">
          Nguồn: Web form <span className="ml-1 text-blue-400">×</span>
        </Badge>
        <span className="text-xs text-zinc-500 cursor-pointer hover:underline">Xóa tất cả</span>
      </div>
    </div>
  );
}
