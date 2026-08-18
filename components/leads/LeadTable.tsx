"use client";

import { Flame, Clock, AlertTriangle, MoreHorizontal, ArrowRightLeft } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface LeadTableProps {
  onOpenScoreDrawer: (leadId: string) => void;
  onOpenConvertModal: (leadId: string) => void;
}

const mockLeads = [
  {
    id: "LD-001",
    name: "John Doe",
    company: "Tech Solutions",
    email: "john@techsol.com",
    phone: "0901234567",
    source: "Web form",
    score: 85,
    scoreType: "hot",
    slaMins: 15,
    slaStatus: "safe", // safe, warning, overdue
    assignee: "Alice S.",
    status: "MQL",
    isDuplicate: false,
  },
  {
    id: "LD-002",
    name: "Jane Smith",
    company: "Global Media",
    email: "jane@global.com",
    phone: "0987654321",
    source: "Chatbot",
    score: 65,
    scoreType: "warm",
    slaMins: 45,
    slaStatus: "warning",
    assignee: "Bob M.",
    status: "Raw",
    isDuplicate: true,
  },
  {
    id: "LD-003",
    name: "Mike Johnson",
    company: "Startup Hub",
    email: "mike.j@startup.io",
    phone: "0912345678",
    source: "Import",
    score: 30,
    scoreType: "cold",
    slaMins: -10,
    slaStatus: "overdue",
    assignee: "Charlie D.",
    status: "SQL",
    isDuplicate: false,
  },
  {
    id: "LD-004",
    name: "Sarah Williams",
    company: "Design Studio",
    email: "sarah@design.co",
    phone: "0934567890",
    source: "Facebook Ads",
    score: 92,
    scoreType: "hot",
    slaMins: 120,
    slaStatus: "safe",
    assignee: "Alice S.",
    status: "MQL",
    isDuplicate: false,
  },
];

export function LeadTable({ onOpenScoreDrawer, onOpenConvertModal }: LeadTableProps) {
  const getScoreBadge = (type: string, score: number) => {
    switch (type) {
      case "hot":
        return <Badge className="bg-red-50 text-red-700 border-red-200 hover:bg-red-100 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800"><Flame className="h-3 w-3 mr-1" /> {score} (Hot)</Badge>;
      case "warm":
        return <Badge className="bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800">{score} (Warm)</Badge>;
      case "cold":
        return <Badge className="bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800">{score} (Cold)</Badge>;
      default:
        return <Badge variant="outline">{score}</Badge>;
    }
  };

  const getSLABadge = (status: string, mins: number) => {
    if (status === "overdue") {
      return (
        <div className="flex items-center text-xs font-medium text-red-600 dark:text-red-400">
          <Clock className="h-3 w-3 mr-1" /> Quá hạn {Math.abs(mins)}p
        </div>
      );
    }
    if (status === "warning") {
      return (
        <div className="flex items-center text-xs font-medium text-amber-600 dark:text-amber-400">
          <Clock className="h-3 w-3 mr-1" /> Còn {mins}p
        </div>
      );
    }
    return (
      <div className="flex items-center text-xs text-zinc-500 dark:text-zinc-400">
        <Clock className="h-3 w-3 mr-1" /> Còn {mins}p
      </div>
    );
  };

  return (
    <div className="border dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-950 shadow-sm overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-zinc-50/50 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50/50 dark:hover:bg-zinc-900/50">
            <TableHead className="font-semibold text-zinc-600 dark:text-zinc-300">Thông tin Lead</TableHead>
            <TableHead className="font-semibold text-zinc-600 dark:text-zinc-300">Nguồn</TableHead>
            <TableHead className="font-semibold text-zinc-600 dark:text-zinc-300 text-center">Lead Score</TableHead>
            <TableHead className="font-semibold text-zinc-600 dark:text-zinc-300">Trạng thái SLA</TableHead>
            <TableHead className="font-semibold text-zinc-600 dark:text-zinc-300">Phụ trách</TableHead>
            <TableHead className="font-semibold text-zinc-600 dark:text-zinc-300">Tiến trình</TableHead>
            <TableHead className="w-[60px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {mockLeads.map((lead) => (
            <TableRow key={lead.id} className="border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900/50 group">
              <TableCell>
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-zinc-900 dark:text-zinc-100">{lead.name}</span>
                    {lead.isDuplicate && (
                      <Badge variant="outline" className="h-5 px-1 bg-red-50 text-red-600 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800 text-[10px]">
                        <AlertTriangle className="h-3 w-3 mr-1" /> Duplicate
                      </Badge>
                    )}
                  </div>
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">{lead.company}</span>
                  <div className="text-[11px] text-zinc-400 dark:text-zinc-500 flex items-center gap-2 mt-0.5">
                    <span>{lead.phone}</span>
                    <span>•</span>
                    <span>{lead.email}</span>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="secondary" className="bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700">
                  {lead.source}
                </Badge>
              </TableCell>
              <TableCell className="text-center">
                <div 
                  className="cursor-pointer inline-block"
                  onClick={() => onOpenScoreDrawer(lead.id)}
                  title="Click để xem chi tiết điểm"
                >
                  {getScoreBadge(lead.scoreType, lead.score)}
                </div>
              </TableCell>
              <TableCell>
                {getSLABadge(lead.slaStatus, lead.slaMins)}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Avatar className="h-6 w-6">
                    <AvatarFallback className="text-[10px] bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400">
                      {lead.assignee.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm text-zinc-600 dark:text-zinc-300">{lead.assignee}</span>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="outline" className="bg-white dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300">
                  {lead.status}
                </Badge>
              </TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger className="inline-flex items-center justify-center rounded-lg text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 h-8 w-8 text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity">
                      <MoreHorizontal className="h-4 w-4" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>Xem chi tiết</DropdownMenuItem>
                    <DropdownMenuItem>Chỉnh sửa Lead</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onOpenScoreDrawer(lead.id)}>Xem chi tiết Score</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => onOpenConvertModal(lead.id)} className="text-blue-600 dark:text-blue-400 font-medium">
                      <ArrowRightLeft className="h-4 w-4 mr-2" /> Convert sang Deal
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
