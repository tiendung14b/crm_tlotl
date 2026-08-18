"use client";

import { MessageSquare, Phone, Mail, MoreHorizontal, Clock, Search, Filter } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

const tickets = [
  {
    id: "TCK-8921",
    customer: "John Doe",
    company: "TechCorp",
    title: "Lỗi không đăng nhập được app trên iOS",
    priority: "high",
    channel: "livechat",
    assignee: "Alice S.",
    status: "in-progress",
    sla: -135, // minutes remaining. Negative means overdue.
    createdAt: "Hôm qua, 10:23 AM",
  },
  {
    id: "TCK-8922",
    customer: "Maria Garcia",
    company: "Global Media",
    title: "Yêu cầu xuất hóa đơn đỏ tháng 7",
    priority: "medium",
    channel: "email",
    assignee: "Bob M.",
    status: "new",
    sla: 45, 
    createdAt: "Hôm nay, 08:15 AM",
  },
  {
    id: "TCK-8923",
    customer: "David Smith",
    company: "Alpha Startup",
    title: "App bị crash khi export báo cáo Excel",
    priority: "urgent",
    channel: "hotline",
    assignee: "Charlie D.",
    status: "in-progress",
    sla: 15,
    createdAt: "Hôm nay, 09:30 AM",
  },
  {
    id: "TCK-8924",
    customer: "Sarah Johnson",
    company: "Beta Design",
    title: "Hỏi về cách thiết lập phân quyền user",
    priority: "low",
    channel: "livechat",
    assignee: "Alice S.",
    status: "waiting",
    sla: 1440,
    createdAt: "2 ngày trước",
  },
  {
    id: "TCK-8925",
    customer: "Mike Ross",
    company: "Pearson Hardman",
    title: "Lỗi đồng bộ dữ liệu với hệ thống ERP",
    priority: "high",
    channel: "email",
    assignee: "Bob M.",
    status: "closed",
    sla: 0,
    createdAt: "Tuần trước",
  },
];

const renderPriorityBadge = (priority: string) => {
  switch (priority) {
    case "urgent":
      return <Badge className="bg-red-600 hover:bg-red-700 text-white border-0">Khẩn cấp</Badge>;
    case "high":
      return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800">Cao</Badge>;
    case "medium":
      return <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800">Trung bình</Badge>;
    case "low":
      return <Badge variant="outline" className="bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700">Thấp</Badge>;
    default:
      return null;
  }
};

const renderStatusBadge = (status: string) => {
  switch (status) {
    case "new":
      return <Badge className="bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800">Mới</Badge>;
    case "in-progress":
      return <Badge className="bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800">Đang xử lý</Badge>;
    case "waiting":
      return <Badge variant="outline" className="text-zinc-500 border-dashed">Chờ khách hàng</Badge>;
    case "closed":
      return <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800">Đã đóng</Badge>;
    default:
      return null;
  }
};

const renderChannelIcon = (channel: string) => {
  switch (channel) {
    case "livechat": return <MessageSquare className="h-4 w-4 text-blue-500" />;
    case "email": return <Mail className="h-4 w-4 text-purple-500" />;
    case "hotline": return <Phone className="h-4 w-4 text-emerald-500" />;
    default: return null;
  }
};

const renderSLA = (sla: number, status: string) => {
  if (status === "closed") {
    return <span className="text-xs text-zinc-400 flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> Hoàn thành</span>;
  }
  if (sla < 0) {
    const overdueStr = `${Math.floor(Math.abs(sla) / 60)}h ${Math.abs(sla) % 60}m`;
    return <span className="text-xs font-bold text-red-600 dark:text-red-400 flex items-center gap-1">Quá hạn {overdueStr}</span>;
  }
  if (sla <= 60) {
    return <span className="text-xs font-semibold text-amber-600 dark:text-amber-500 flex items-center gap-1"><Clock className="h-3 w-3" /> Còn {sla} phút</span>;
  }
  const hours = Math.floor(sla / 60);
  return <span className="text-xs text-zinc-600 dark:text-zinc-400 flex items-center gap-1"><Clock className="h-3 w-3" /> Còn {hours}h</span>;
};
import { CheckCircle2 } from "lucide-react"; // Import missing CheckCircle2

interface TicketTableProps {
  onRowClick: (id: string) => void;
}

export function TicketTable({ onRowClick }: TicketTableProps) {
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Toolbar */}
      <div className="p-6 pb-4 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-2 w-full max-w-md">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <Input 
              placeholder="Tìm mã ticket, tiêu đề hoặc khách hàng..." 
              className="pl-9 bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800"
            />
          </div>
          <Button variant="outline" className="bg-white dark:bg-zinc-950 shrink-0">
            <Filter className="h-4 w-4 mr-2" /> Lọc (1)
          </Button>
        </div>
      </div>

      <div className="flex-1 px-6 pb-6 overflow-y-auto">
        <div className="border dark:border-zinc-800 rounded-xl bg-white dark:bg-zinc-950 shadow-sm">
          <Table>
            <TableHeader>
              <TableRow className="bg-zinc-50/50 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800">
                <TableHead className="font-semibold text-zinc-600 dark:text-zinc-300 w-[100px]">Mã Ticket</TableHead>
                <TableHead className="font-semibold text-zinc-600 dark:text-zinc-300 min-w-[250px]">Tiêu đề / Khách hàng</TableHead>
                <TableHead className="font-semibold text-zinc-600 dark:text-zinc-300 w-[120px]">Ưu tiên</TableHead>
                <TableHead className="font-semibold text-zinc-600 dark:text-zinc-300 w-[150px]">SLA Cam kết</TableHead>
                <TableHead className="font-semibold text-zinc-600 dark:text-zinc-300 w-[120px]">Nhân viên</TableHead>
                <TableHead className="font-semibold text-zinc-600 dark:text-zinc-300 w-[120px]">Trạng thái</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tickets.map((ticket) => (
                <TableRow 
                  key={ticket.id} 
                  className="border-zinc-100 dark:border-zinc-800 group hover:bg-zinc-50 dark:hover:bg-zinc-900/50 cursor-pointer"
                  onClick={() => onRowClick(ticket.id)}
                >
                  <TableCell className="font-medium text-xs text-zinc-500 dark:text-zinc-400">
                    {ticket.id}
                  </TableCell>
                  <TableCell>
                    <div className="font-semibold text-zinc-900 dark:text-zinc-100 mb-1 line-clamp-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {ticket.title}
                    </div>
                    <div className="text-xs flex items-center gap-2 text-zinc-500">
                      <span className="flex items-center gap-1" title="Kênh tiếp nhận">{renderChannelIcon(ticket.channel)}</span>
                      <span>{ticket.customer} ({ticket.company})</span>
                      <span>•</span>
                      <span>{ticket.createdAt}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {renderPriorityBadge(ticket.priority)}
                  </TableCell>
                  <TableCell>
                    {renderSLA(ticket.sla, ticket.status)}
                  </TableCell>
                  <TableCell className="text-sm text-zinc-700 dark:text-zinc-300 font-medium">
                    {ticket.assignee}
                  </TableCell>
                  <TableCell>
                    {renderStatusBadge(ticket.status)}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger className="inline-flex items-center justify-center rounded-lg text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 h-8 w-8 text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity">
                        <MoreHorizontal className="h-4 w-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>Chuyển giao cho người khác</DropdownMenuItem>
                        <DropdownMenuItem>Đánh dấu Đã xử lý</DropdownMenuItem>
                        <DropdownMenuItem className="text-red-600">Xóa ticket</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
