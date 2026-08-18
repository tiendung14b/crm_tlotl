"use client";

import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Megaphone,
  Magnet,
  BarChart3,
  KanbanSquare,
  TrendingUp,
  Ticket,
  Clock,
  ShieldCheck,
  ChevronDown,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="flex w-64 flex-col gap-4 border-r dark:border-zinc-800 bg-zinc-50/40 dark:bg-zinc-950/40 p-4 min-h-screen overflow-y-auto">
      {/* Profile Section */}
      <div className="flex items-center justify-between mb-2 cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-900 p-2 rounded-md transition-colors">
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src="https://i.pravatar.cc/150?u=harry" alt="Admin User" />
            <AvatarFallback>AD</AvatarFallback>
          </Avatar>
          <span className="font-medium text-sm dark:text-zinc-200">Admin User</span>
        </div>
        <ChevronDown className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
      </div>

      <nav className="flex flex-col gap-1">
        <NavItem icon={LayoutDashboard} label="Dashboard Tổng Quan" href="/" active={pathname === "/"} />
      </nav>

      {/* Marketing Section */}
      <div className="mt-2 flex flex-col gap-1">
        <div className="px-2 text-xs font-semibold text-zinc-500 dark:text-zinc-500 mb-1 uppercase tracking-wider">
          Marketing
        </div>
        <nav className="flex flex-col gap-1">
          <NavItem icon={Megaphone} label="Chiến Dịch" href="/marketing/campaigns" active={pathname?.startsWith("/marketing/campaigns")} />
          <NavItem icon={Magnet} label="Thu Thập Leads" badge="12" href="/marketing/leads" active={pathname?.startsWith("/marketing/leads")} />
          <NavItem icon={BarChart3} label="Báo Cáo Marketing" />
        </nav>
      </div>

      {/* Sales Section */}
      <div className="mt-2 flex flex-col gap-1">
        <div className="px-2 text-xs font-semibold text-zinc-500 dark:text-zinc-500 mb-1 uppercase tracking-wider">
          Sale
        </div>
        <nav className="flex flex-col gap-1">
          <NavItem icon={KanbanSquare} label="Cơ Hội / Deals" badge="5" href="/sales/deals" active={pathname?.startsWith("/sales/deals")} />
          <NavItem icon={Users} label="Khách Hàng" href="/sales/customers" active={pathname?.startsWith("/sales/customers")} />
          <NavItem icon={TrendingUp} label="Dự Báo Doanh Số" />
        </nav>
      </div>

      {/* CSKH Section */}
      <div className="mt-2 flex flex-col gap-1">
        <div className="px-2 text-xs font-semibold text-zinc-500 dark:text-zinc-500 mb-1 uppercase tracking-wider">
          CSKH
        </div>
        <nav className="flex flex-col gap-1">
          <NavItem icon={Ticket} label="Tickets Hỗ Trợ" badge="3" href="/support/tickets" active={pathname?.startsWith("/support/tickets")} />
          <NavItem icon={Clock} label="Theo Dõi SLA" />
        </nav>
      </div>

      {/* Admin Section */}
      <div className="mt-2 flex flex-col gap-1">
        <div className="px-2 text-xs font-semibold text-zinc-500 dark:text-zinc-500 mb-1 uppercase tracking-wider">
          Quản Trị
        </div>
        <nav className="flex flex-col gap-1">
          <NavItem icon={ShieldCheck} label="Phân Quyền Truy Cập" />
        </nav>
      </div>
    </div>
  );
}

function NavItem({
  icon: Icon,
  label,
  badge,
  active,
  href = "#",
}: {
  icon: any;
  label: string;
  badge?: string;
  active?: boolean;
  href?: string;
}) {
  return (
    <a
      href={href}
      className={`flex items-center justify-between cursor-pointer rounded-md px-3 py-2 text-sm transition-colors ${
        active ? "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 font-medium" : "hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
      }`}
    >
      <div className="flex items-center gap-3">
        <Icon className={`h-4 w-4 ${active ? "text-blue-600 dark:text-blue-400" : "text-zinc-500 dark:text-zinc-500"}`} />
        {label}
      </div>
      {badge && (
        <Badge
          variant="secondary"
          className={`h-5 px-1.5 min-w-[20px] flex justify-center text-[10px] rounded-full ${
            active ? "bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-600 dark:text-white" : "bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
          }`}
        >
          {badge}
        </Badge>
      )}
    </a>
  );
}
