"use client";

import React, { useState, useMemo } from "react";
import { UserSelectModal, UserItem } from "./UserSelectModal";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, UserX, UserPlus, UserCheck } from "lucide-react";

export type { UserItem };

interface UserPickerPopupProps {
  users: UserItem[];
  selectedUserId?: string | null;
  onSelect: (userId: string | null, user: UserItem | null) => void;
  trigger?: React.ReactNode;
  title?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export function UserPickerPopup({
  users,
  selectedUserId,
  onSelect,
  trigger,
  title = "Chọn Người Phụ Trách",
  placeholder = "Chưa chỉ định người thực hiện",
  disabled = false,
  className,
}: UserPickerPopupProps) {
  const [modalOpen, setModalOpen] = useState(false);

  const selectedUser = useMemo(() => {
    if (!selectedUserId || selectedUserId === "none" || selectedUserId === "unassigned") {
      return null;
    }
    return users.find((u) => u.id === selectedUserId) || null;
  }, [users, selectedUserId]);

  return (
    <>
      {trigger ? (
        <div onClick={() => !disabled && setModalOpen(true)} className={className}>
          {trigger}
        </div>
      ) : (
        <button
          type="button"
          disabled={disabled}
          onClick={() => setModalOpen(true)}
          className={`flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl border border-zinc-200/90 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/90 text-xs font-medium hover:border-blue-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/60 shadow-2xs transition-all w-full cursor-pointer group ${className || ""}`}
        >
          {selectedUser ? (
            <div className="flex items-center gap-2 truncate">
              <Avatar className="size-5 shrink-0 border border-zinc-200 dark:border-zinc-700">
                <AvatarImage src={selectedUser.avatar || undefined} />
                <AvatarFallback className="text-[9px] font-bold bg-blue-100 text-blue-700">
                  {(selectedUser.name || "U").slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="font-semibold text-zinc-800 dark:text-zinc-200 truncate">
                {selectedUser.name}
              </span>
              <span className="text-[10px] text-zinc-400 capitalize">
                ({selectedUser.role || "Member"})
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-zinc-400 dark:text-zinc-500">
              <UserPlus className="size-3.5" />
              <span>{placeholder}</span>
            </div>
          )}

          <div className="flex items-center gap-1 text-blue-600 dark:text-blue-400 shrink-0">
            <span className="text-[11px] font-semibold group-hover:underline">
              {selectedUser ? "Đổi" : "Chọn"}
            </span>
            <ChevronDown className="size-3.5 text-zinc-400" />
          </div>
        </button>
      )}

      {/* Render dedicated modal dialog */}
      <UserSelectModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        users={users}
        selectedUserId={selectedUserId}
        onSelect={onSelect}
        title={title}
      />
    </>
  );
}
