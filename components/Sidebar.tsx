"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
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
  CheckSquare,
  UserCog,
  LogOut,
  Cloud,
  User,
  Settings,
  Compass,
  Sparkles,
  ClipboardList,
  Building2,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/components/auth/AuthContext";
import { LoginModal } from "@/components/auth/LoginModal";

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  return (
    <>
      <div className="flex w-64 flex-col gap-4 border-r dark:border-zinc-800 bg-white/70 dark:bg-zinc-950/70 backdrop-blur-md p-4 min-h-screen overflow-y-auto">
        {/* Profile Section */}
        <Link
          href={user ? "/profile" : "/login"}
          className="flex items-center justify-between p-2 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-900/60 hover:bg-zinc-100/90 dark:hover:bg-zinc-800/80 cursor-pointer transition-all shadow-xs group"
          title={user ? "Trang cá nhân & Cài đặt tài khoản" : "Bấm để đăng nhập"}
        >
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="relative shrink-0">
              <Avatar className="h-9 w-9 border border-zinc-200 dark:border-zinc-700">
                <AvatarImage src={user?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"} alt={user?.name || "User"} />
                <AvatarFallback>{(user?.name || "AD").slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-zinc-900 ${user ? "bg-emerald-500" : "bg-zinc-400"}`} />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-semibold text-xs text-zinc-900 dark:text-zinc-100 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400">
                {user?.name || "Chưa đăng nhập"}
              </span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <Badge
                  variant="outline"
                  className={`text-[9px] py-0 px-1 font-medium capitalize h-4 ${
                    user?.role === "admin"
                      ? "bg-red-50 text-red-600 border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-800"
                      : user?.role === "manager"
                      ? "bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800"
                      : "bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-800"
                  }`}
                >
                  {user?.role || "Khách"}
                </Badge>
                <span className="text-[10px] text-zinc-400 truncate">@{user?.username || "login"}</span>
              </div>
            </div>
          </div>
          <ChevronDown className="h-4 w-4 text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-300 shrink-0" />
        </Link>

        {/* Main Navigation */}
        <nav className="flex flex-col gap-1">
          <NavItem icon={LayoutDashboard} label="Dashboard Tổng Quan" href="/" active={pathname === "/"} />
          <NavItem
            icon={Sparkles}
            label="Gợi Ý Du Lịch (AI)"
            badge="Hybrid"
            href="/recommendations"
            active={pathname?.startsWith("/recommendations")}
            highlight={pathname?.startsWith("/recommendations")}
          />
          <NavItem
            icon={Compass}
            label="Quản Lý Địa Điểm"
            badge="56"
            href="/locations"
            active={pathname?.startsWith("/locations")}
            highlight={pathname?.startsWith("/locations")}
          />
          <NavItem
            icon={CheckSquare}
            label="Quản Lý Task (Jira)"
            badge="6"
            href="/tasks"
            active={pathname?.startsWith("/tasks")}
          />
          <NavItem
            icon={User}
            label="Hồ Sơ Cá Nhân"
            href="/profile"
            active={pathname?.startsWith("/profile")}
          />
        </nav>

        {/* Quản Trị Hệ Thống */}
        <div className="mt-1 flex flex-col gap-1">
          <div className="px-2 text-[11px] font-bold text-zinc-400 dark:text-zinc-500 mb-1 uppercase tracking-wider">
            Quản Trị Hệ Thống
          </div>
          <nav className="flex flex-col gap-1">
            <NavItem
              icon={UserCog}
              label="Quản Trị Người Dùng"
              href="/admin/users"
              active={pathname?.startsWith("/admin/users")}
              badge={user?.role === "admin" ? "Admin" : undefined}
            />
            <NavItem
              icon={Cloud}
              label="Cài Đặt & Cloudinary"
              href="/admin/settings"
              active={pathname?.startsWith("/admin/settings")}
              badge="Config"
            />
            <NavItem
              icon={ClipboardList}
              label="Khảo Sát Chuyên Gia"
              href="/admin/surveys"
              active={pathname?.startsWith("/admin/surveys")}
              badge="Survey"
            />
          </nav>
        </div>

        {/* Marketing Section */}
        <div className="mt-1 flex flex-col gap-1">
          <div className="px-2 text-[11px] font-bold text-zinc-400 dark:text-zinc-500 mb-1 uppercase tracking-wider">
            Marketing
          </div>
          <nav className="flex flex-col gap-1">
            <NavItem icon={Megaphone} label="Chiến Dịch" href="/marketing/campaigns" active={pathname?.startsWith("/marketing/campaigns")} />
            <NavItem icon={Magnet} label="Thu Thập Leads" badge="12" href="/marketing/leads" active={pathname?.startsWith("/marketing/leads")} />
            <NavItem icon={BarChart3} label="Báo Cáo Marketing" />
          </nav>
        </div>

        {/* Sales Section */}
        <div className="mt-1 flex flex-col gap-1">
          <div className="px-2 text-[11px] font-bold text-zinc-400 dark:text-zinc-500 mb-1 uppercase tracking-wider">
            Sale
          </div>
          <nav className="flex flex-col gap-1">
            <NavItem icon={KanbanSquare} label="Cơ Hội / Deals" badge="5" href="/sales/deals" active={pathname?.startsWith("/sales/deals")} />
            <NavItem icon={Building2} label="Khách Hàng B2B" badge="B2B" href="/sales/b2b" active={pathname?.startsWith("/sales/b2b")} />
            <NavItem icon={Users} label="Khách Hàng" href="/sales/customers" active={pathname?.startsWith("/sales/customers")} />
            <NavItem icon={TrendingUp} label="Dự Báo Doanh Số" />
          </nav>
        </div>

        {/* CSKH Section */}
        <div className="mt-1 flex flex-col gap-1">
          <div className="px-2 text-[11px] font-bold text-zinc-400 dark:text-zinc-500 mb-1 uppercase tracking-wider">
            CSKH
          </div>
          <nav className="flex flex-col gap-1">
            <NavItem icon={Ticket} label="Tickets Hỗ Trợ" badge="3" href="/support/tickets" active={pathname?.startsWith("/support/tickets")} />
            <NavItem icon={Clock} label="Theo Dõi SLA" />
          </nav>
        </div>

        {user && (
          <div className="mt-auto pt-2 border-t border-zinc-200 dark:border-zinc-800">
            <button
              onClick={() => logout()}
              className="flex items-center gap-2 w-full px-3 py-2 text-xs text-zinc-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50/50 dark:hover:bg-red-950/20 rounded-md transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              Đăng xuất khỏi tài khoản
            </button>
          </div>
        )}
      </div>

      <LoginModal open={loginModalOpen} onOpenChange={setLoginModalOpen} />
    </>
  );
}

function NavItem({
  icon: Icon,
  label,
  badge,
  active,
  href = "#",
  highlight,
}: {
  icon: any;
  label: string;
  badge?: string;
  active?: boolean;
  href?: string;
  highlight?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`flex items-center justify-between cursor-pointer rounded-lg px-3 py-2 text-xs font-medium transition-all ${
        active
          ? "bg-blue-600 text-white shadow-xs"
          : highlight
          ? "bg-blue-50/80 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-950/50"
          : "hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
      }`}
    >
      <div className="flex items-center gap-2.5">
        <Icon className={`h-4 w-4 ${active ? "text-white" : highlight ? "text-blue-600 dark:text-blue-400" : "text-zinc-500 dark:text-zinc-400"}`} />
        <span>{label}</span>
      </div>
      {badge && (
        <Badge
          variant="secondary"
          className={`h-5 px-1.5 min-w-[20px] flex justify-center text-[10px] rounded-full font-semibold ${
            active
              ? "bg-white/20 text-white"
              : highlight
              ? "bg-blue-600 text-white"
              : "bg-zinc-200/80 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
          }`}
        >
          {badge}
        </Badge>
      )}
    </Link>
  );
}
