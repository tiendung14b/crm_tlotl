"use client";

import React, { useState, useMemo, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Search,
  UserX,
  Check,
  UserCheck,
  Users,
  X,
  UserPlus,
  ShieldAlert,
  Briefcase,
  User,
} from "lucide-react";

export interface UserItem {
  id: string;
  name: string;
  username?: string;
  email?: string;
  avatar?: string | null;
  role?: string;
}

interface UserSelectModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  users: UserItem[];
  selectedUserId?: string | null;
  onSelect: (userId: string | null, user: UserItem | null) => void;
  title?: string;
}

export function UserSelectModal({
  open,
  onOpenChange,
  users,
  selectedUserId,
  onSelect,
  title = "Chọn Người Phụ Trách (Assignee)",
}: UserSelectModalProps) {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"all" | "admin" | "manager" | "member">("all");
  const [tempSelectedId, setTempSelectedId] = useState<string | null>(selectedUserId || null);

  useEffect(() => {
    if (open) {
      setTempSelectedId(
        selectedUserId === "none" || selectedUserId === "unassigned" ? null : selectedUserId || null
      );
      setSearch("");
      setActiveTab("all");
    }
  }, [open, selectedUserId]);

  const counts = useMemo(() => {
    return {
      all: users.length,
      admin: users.filter((u) => u.role === "admin").length,
      manager: users.filter((u) => u.role === "manager").length,
      member: users.filter((u) => u.role === "member" || !u.role).length,
    };
  }, [users]);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      // Tab filter
      if (activeTab === "admin" && u.role !== "admin") return false;
      if (activeTab === "manager" && u.role !== "manager") return false;
      if (activeTab === "member" && u.role !== "member" && u.role) return false;

      // Search filter
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        u.name?.toLowerCase().includes(q) ||
        u.username?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q)
      );
    });
  }, [users, activeTab, search]);

  const selectedUserObj = useMemo(() => {
    if (!tempSelectedId) return null;
    return users.find((u) => u.id === tempSelectedId) || null;
  }, [users, tempSelectedId]);

  const handleConfirm = () => {
    onSelect(tempSelectedId, selectedUserObj);
    onOpenChange(false);
  };

  const handlePickAndConfirm = (u: UserItem | null) => {
    const id = u ? u.id : null;
    setTempSelectedId(id);
    onSelect(id, u);
    onOpenChange(false);
  };

  const getRoleBadge = (role?: string) => {
    switch (role) {
      case "admin":
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
            <ShieldAlert className="size-2.5" />
            Admin
          </span>
        );
      case "manager":
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
            <Briefcase className="size-2.5" />
            Manager
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            <User className="size-2.5" />
            Member
          </span>
        );
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[160] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity animate-in fade-in duration-200"
        onClick={() => onOpenChange(false)}
      />

      {/* Modal Dialog Content */}
      <div className="relative w-full max-w-2xl max-h-[88vh] rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 shadow-2xl flex flex-col overflow-hidden z-[170] animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-5 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/50 dark:bg-zinc-900/60">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-2xl bg-blue-600/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center shadow-xs">
              <Users className="size-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                {title}
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Chọn thành viên chịu trách nhiệm thực hiện và cập nhật tiến độ công việc
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="p-2 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Search & Filter Tabs */}
        <div className="p-4 border-b border-zinc-100 dark:border-zinc-800 space-y-3 bg-white dark:bg-zinc-900">
          {/* Search Box */}
          <div className="relative">
            <Search className="absolute left-3.5 top-3 size-4 text-zinc-400 pointer-events-none" />
            <Input
              placeholder="Tìm theo họ tên, username hoặc email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 pr-9 h-10 text-xs rounded-xl bg-zinc-50/80 dark:bg-zinc-800/60 border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-800"
              autoFocus
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-3 text-zinc-400 hover:text-zinc-600 p-0.5 rounded-full"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          {/* Role Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {[
              { key: "all", label: `Tất cả (${counts.all})` },
              { key: "admin", label: `Quản trị viên (${counts.admin})` },
              { key: "manager", label: `Quản lý (${counts.manager})` },
              { key: "member", label: `Nhân viên (${counts.member})` },
            ].map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key as any)}
                  className={`text-xs px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-all ${
                    active
                      ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 shadow-xs"
                      : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* User List / Grid */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-[50vh]">
          {/* Option 0: Unassigned */}
          <div
            onClick={() => handlePickAndConfirm(null)}
            className={`group relative flex items-center justify-between p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
              !tempSelectedId
                ? "border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 shadow-xs"
                : "border-dashed border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 bg-zinc-50/50 dark:bg-zinc-900/40"
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`size-10 rounded-2xl flex items-center justify-center transition-colors ${
                  !tempSelectedId
                    ? "bg-blue-600 text-white"
                    : "bg-zinc-200 dark:bg-zinc-800 text-zinc-500"
                }`}
              >
                <UserX className="size-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                  <span>Chưa chỉ định (Hủy gán người phụ trách)</span>
                </div>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Công việc sẽ ở trạng thái chờ phân bổ thành viên thực hiện
                </p>
              </div>
            </div>

            {!tempSelectedId && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-600 text-white text-[11px] font-semibold shadow-xs">
                <Check className="size-3.5" />
                <span>Đang chọn</span>
              </div>
            )}
          </div>

          {/* User Cards Grid */}
          {filteredUsers.length === 0 ? (
            <div className="p-10 text-center text-xs text-zinc-400">
              Không tìm thấy thành viên nào phù hợp với từ khóa "{search}"
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {filteredUsers.map((u) => {
                const isSelected = tempSelectedId === u.id;
                return (
                  <div
                    key={u.id}
                    onClick={() => handlePickAndConfirm(u)}
                    className={`relative p-3 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 cursor-pointer group ${
                      isSelected
                        ? "border-blue-600 bg-blue-50/60 dark:bg-blue-950/40 shadow-md ring-2 ring-blue-500/20"
                        : "border-zinc-200/90 dark:border-zinc-800/80 hover:border-zinc-300 dark:hover:border-zinc-700 bg-white dark:bg-zinc-900/80 hover:shadow-xs"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <Avatar className="size-10 border-2 border-zinc-200 dark:border-zinc-700 shrink-0">
                        <AvatarImage src={u.avatar || undefined} />
                        <AvatarFallback className="text-xs font-bold bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                          {(u.name || u.username || "U").slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
                            {u.name}
                          </span>
                          {getRoleBadge(u.role)}
                        </div>
                        <p className="text-[11px] text-zinc-400 truncate">
                          {u.username ? `@${u.username}` : ""} {u.email ? `• ${u.email}` : ""}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {isSelected ? (
                        <div className="size-7 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-xs">
                          <Check className="size-4 stroke-[3]" />
                        </div>
                      ) : (
                        <div className="size-7 rounded-full border border-zinc-300 dark:border-zinc-700 group-hover:border-blue-400 flex items-center justify-center text-transparent group-hover:text-blue-500 transition-colors">
                          <Check className="size-3.5" />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/60 flex items-center justify-between">
          <div className="text-xs">
            {selectedUserObj ? (
              <span className="text-zinc-600 dark:text-zinc-300">
                Đang chọn: <strong className="text-blue-600 dark:text-blue-400">{selectedUserObj.name}</strong> (@{selectedUserObj.username})
              </span>
            ) : (
              <span className="text-zinc-400 italic">Chưa chỉ định người phụ trách</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="h-8 text-xs px-3"
            >
              Đóng
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleConfirm}
              className="h-8 text-xs px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-xs"
            >
              Áp Dụng
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Interactive Assignee Card Trigger to place in Task Details or Create Task Dialog.
 * Clicking it opens the UserSelectModal.
 */
interface AssigneeCardTriggerProps {
  users: UserItem[];
  selectedUserId?: string | null;
  onSelect: (userId: string | null, user: UserItem | null) => void;
  className?: string;
}

export function AssigneeCardTrigger({
  users,
  selectedUserId,
  onSelect,
  className,
}: AssigneeCardTriggerProps) {
  const [modalOpen, setModalOpen] = useState(false);

  const selectedUser = useMemo(() => {
    if (!selectedUserId || selectedUserId === "none" || selectedUserId === "unassigned") {
      return null;
    }
    return users.find((u) => u.id === selectedUserId) || null;
  }, [users, selectedUserId]);

  return (
    <>
      <button
        type="button"
        onClick={() => setModalOpen(true)}
        className={`w-full flex items-center justify-between gap-3 p-2.5 rounded-xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-50/80 dark:hover:bg-zinc-800/60 hover:border-blue-400/60 dark:hover:border-blue-500/50 shadow-2xs transition-all cursor-pointer text-left group ${className || ""}`}
      >
        {selectedUser ? (
          <div className="flex items-center gap-2.5 min-w-0">
            <Avatar className="size-7 border border-zinc-200 dark:border-zinc-700 shrink-0">
              <AvatarImage src={selectedUser.avatar || undefined} />
              <AvatarFallback className="text-[10px] font-bold bg-blue-100 text-blue-700">
                {(selectedUser.name || "U").slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate flex items-center gap-1.5">
                <span>{selectedUser.name}</span>
                <span className="text-[10px] font-normal text-zinc-400 capitalize">
                  ({selectedUser.role || "Member"})
                </span>
              </div>
              <p className="text-[10px] text-zinc-400 truncate">@{selectedUser.username}</p>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-zinc-400 dark:text-zinc-500">
            <div className="size-7 rounded-lg border border-dashed border-zinc-300 dark:border-zinc-700 flex items-center justify-center">
              <UserPlus className="size-3.5" />
            </div>
            <span className="text-xs font-medium">Chưa chỉ định người thực hiện</span>
          </div>
        )}

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 group-hover:underline">
            {selectedUser ? "Đổi người" : "Chọn người"}
          </span>
          <UserCheck className="size-3.5 text-blue-600 dark:text-blue-400" />
        </div>
      </button>

      <UserSelectModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        users={users}
        selectedUserId={selectedUserId}
        onSelect={onSelect}
      />
    </>
  );
}
