"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { Search, Bell, ShieldCheck, UserCircle, LogIn, Cloud, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useAuth } from "@/components/auth/AuthContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export function Header() {
  const pathname = usePathname();
  const { user } = useAuth();

  const getBreadcrumbs = () => {
    if (pathname?.startsWith("/recommendations")) {
      return { parent: "Du Lịch & AI", parentHref: "/recommendations", current: "Demo Tính Năng Gợi Ý (AI Hybrid)" };
    }
    if (pathname?.startsWith("/locations")) {
      return { parent: "Du Lịch & AI", parentHref: "/locations", current: "Quản Lý Địa Điểm (Dataset Hub)" };
    }
    if (pathname?.startsWith("/tasks")) {
      return { parent: "Quản Lý Dự Án", parentHref: "/tasks", current: "Jira Sprint Board (Tasks)" };
    }
    if (pathname?.startsWith("/admin/settings")) {
      return { parent: "Cài Đặt Hệ Thống", parentHref: "/admin/settings", current: "Cấu Hình Cloudinary" };
    }
    if (pathname?.startsWith("/admin/users")) {
      return { parent: "Cài Đặt Hệ Thống", parentHref: "/admin/users", current: "Quản Trị Người Dùng" };
    }
    if (pathname?.startsWith("/admin/surveys")) {
      return { parent: "Cài Đặt Hệ Thống", parentHref: "/admin/surveys", current: "Khảo Sát Chuyên Gia" };
    }
    if (pathname?.startsWith("/profile")) {
      return { parent: "Tài Khoản", parentHref: "/profile", current: "Hồ Sơ Cá Nhân" };
    }
    if (pathname?.startsWith("/marketing")) {
      return { parent: "Marketing", parentHref: "/marketing/campaigns", current: "Chiến Dịch & Leads" };
    }
    if (pathname?.startsWith("/sales")) {
      return { parent: "Kinh Doanh", parentHref: "/sales/deals", current: "Cơ Hội & Khách Hàng" };
    }
    if (pathname?.startsWith("/support")) {
      return { parent: "CSKH", parentHref: "/support/tickets", current: "Tickets Hỗ Trợ" };
    }
    return { parent: "Tổng Quan", parentHref: "/", current: "Executive Dashboard" };
  };

  const breadcrumbs = getBreadcrumbs();

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b bg-white/70 dark:bg-zinc-950/70 backdrop-blur-md px-6 z-10">
      <div className="flex items-center gap-2">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink
                href={breadcrumbs.parentHref}
                className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
              >
                {breadcrumbs.parent}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                {breadcrumbs.current}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative w-56 hidden md:block">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-zinc-400" />
          <Input
            type="search"
            placeholder="Tìm kiếm hệ thống..."
            className="h-8 w-full bg-zinc-50 dark:bg-zinc-900 pl-8 pr-10 text-xs border-zinc-200 dark:border-zinc-800"
          />
          <div className="absolute right-2 top-2 flex items-center text-[10px] text-zinc-400">
            <kbd className="font-sans px-1 rounded bg-zinc-100 dark:bg-zinc-800">⌘K</kbd>
          </div>
        </div>

        <div className="flex items-center gap-1 text-zinc-500">
          <ThemeToggle />
          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-zinc-100 dark:hover:bg-zinc-800">
            <Bell className="h-4 w-4" />
          </Button>
        </div>

        <div className="h-4 w-px bg-zinc-200 dark:border-zinc-800 mx-1 hidden sm:block" />

        {/* Current user pill - links to profile */}
        {user ? (
          <Link
            href="/profile"
            className="flex items-center gap-2 pl-1 hover:opacity-85 transition-all p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/60"
            title="Xem & chỉnh sửa hồ sơ cá nhân"
          >
            <Avatar className="h-7 w-7 border border-zinc-200 dark:border-zinc-700">
              <AvatarImage src={user.avatar || undefined} />
              <AvatarFallback className="text-[10px]">
                {user.name.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="hidden lg:flex flex-col text-left">
              <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 leading-tight">
                {user.name}
              </span>
              <span className="text-[10px] text-zinc-400 capitalize">
                {user.role === "admin" ? "Quản trị viên" : user.role === "manager" ? "Quản lý" : "Nhân viên"}
              </span>
            </div>
          </Link>
        ) : (
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-zinc-400 text-xs">
              Chưa đăng nhập
            </Badge>
          </div>
        )}
      </div>
    </header>
  );
}
