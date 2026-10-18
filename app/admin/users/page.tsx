"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Header } from "@/components/Header";
import { useAuth } from "@/components/auth/AuthContext";
import { LoginModal } from "@/components/auth/LoginModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ShieldCheck,
  UserPlus,
  Search,
  RefreshCw,
  Users,
  Shield,
  Briefcase,
  UserCheck,
  Lock,
  Unlock,
  Trash2,
  Edit2,
  AlertTriangle,
  Loader2,
  KeyRound,
  CheckCircle,
} from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export default function UserManagementPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // Create User Modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState("member");
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // Edit / Reset Modal
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editRole, setEditRole] = useState("");
  const [editPassword, setEditPassword] = useState("");
  const [editLoading, setEditLoading] = useState(false);

  // Switch / Login helper
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  // Confirmation dialogs state
  const [statusConfirmUser, setStatusConfirmUser] = useState<any | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);

  const [deleteConfirmUser, setDeleteConfirmUser] = useState<any | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Notice dialog state
  const [noticeModal, setNoticeModal] = useState<{
    open: boolean;
    title: string;
    message: string;
    variant?: "danger" | "warning" | "info";
  }>({
    open: false,
    title: "",
    message: "",
    variant: "warning",
  });

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/users");
      const data = await res.json();
      if (data.users) {
        setUsers(data.users);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const isAdmin = user?.role === "admin";

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      setCreateError("Chỉ tài khoản Admin mới có quyền tạo người dùng!");
      return;
    }

    setCreateLoading(true);
    setCreateError(null);

    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: newUsername.trim(),
          password: newPassword,
          name: newName.trim(),
          email: newEmail.trim() || null,
          role: newRole,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setCreateModalOpen(false);
        setNewUsername("");
        setNewPassword("");
        setNewName("");
        setNewEmail("");
        setNewRole("member");
        fetchUsers();
      } else {
        setCreateError(data.error || "Tạo người dùng thất bại");
      }
    } catch (err: any) {
      setCreateError(err.message || "Lỗi máy chủ khi kết nối");
    } finally {
      setCreateLoading(false);
    }
  };

  const handleToggleStatus = (targetUser: any) => {
    if (!isAdmin) {
      setNoticeModal({
        open: true,
        title: "Không có quyền thực hiện",
        message: "Chỉ Quản trị viên (Admin) mới có quyền kích hoạt hoặc tạm khóa tài khoản người dùng.",
        variant: "warning",
      });
      return;
    }
    setStatusConfirmUser(targetUser);
  };

  const executeToggleStatus = async () => {
    if (!statusConfirmUser) return;
    const nextStatus = statusConfirmUser.status === "active" ? "inactive" : "active";
    try {
      setStatusLoading(true);
      const res = await fetch(`/api/users/${statusConfirmUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u.id === statusConfirmUser.id ? { ...u, status: nextStatus } : u))
        );
        setStatusConfirmUser(null);
      } else {
        const d = await res.json();
        setNoticeModal({
          open: true,
          title: "Thao tác thất bại",
          message: d.error || "Không thể cập nhật trạng thái người dùng.",
          variant: "danger",
        });
      }
    } catch (err: any) {
      console.error(err);
      setNoticeModal({
        open: true,
        title: "Lỗi kết nối",
        message: err.message || "Đã xảy ra lỗi khi kết nối tới máy chủ.",
        variant: "danger",
      });
    } finally {
      setStatusLoading(false);
    }
  };

  const handleDeleteUser = (targetUser: any) => {
    if (!isAdmin) {
      setNoticeModal({
        open: true,
        title: "Không có quyền thực hiện",
        message: "Chỉ Quản trị viên (Admin) mới có quyền xóa tài khoản người dùng.",
        variant: "warning",
      });
      return;
    }
    if (user?.id === targetUser.id) {
      setNoticeModal({
        open: true,
        title: "Thao tác không hợp lệ",
        message: "Bạn không thể tự xóa tài khoản của chính mình khi đang đăng nhập.",
        variant: "warning",
      });
      return;
    }
    setDeleteConfirmUser(targetUser);
  };

  const executeDeleteUser = async () => {
    if (!deleteConfirmUser) return;
    try {
      setDeleteLoading(true);
      const res = await fetch(`/api/users/${deleteConfirmUser.id}`, { method: "DELETE" });
      if (res.ok) {
        setUsers((prev) => prev.filter((u) => u.id !== deleteConfirmUser.id));
        setDeleteConfirmUser(null);
      } else {
        const d = await res.json();
        setNoticeModal({
          open: true,
          title: "Không thể xóa người dùng",
          message: d.error || "Không thể xóa tài khoản này.",
          variant: "danger",
        });
      }
    } catch (err: any) {
      console.error(err);
      setNoticeModal({
        open: true,
        title: "Lỗi kết nối",
        message: err.message || "Đã xảy ra lỗi khi xóa người dùng.",
        variant: "danger",
      });
    } finally {
      setDeleteLoading(false);
    }
  };

  const openEditModal = (targetUser: any) => {
    setEditingUser(targetUser);
    setEditName(targetUser.name);
    setEditEmail(targetUser.email || "");
    setEditRole(targetUser.role);
    setEditPassword("");
    setEditModalOpen(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setEditLoading(true);

    try {
      const body: any = {
        name: editName.trim(),
        email: editEmail.trim() || null,
        role: editRole,
      };
      if (editPassword.trim()) {
        body.password = editPassword.trim();
      }

      const res = await fetch(`/api/users/${editingUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        setEditModalOpen(false);
        fetchUsers();
      } else {
        const d = await res.json();
        alert(d.error || "Lỗi cập nhật");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setEditLoading(false);
    }
  };

  // Filtered users
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (search.trim()) {
        const q = search.toLowerCase();
        const mUser = u.username.toLowerCase().includes(q);
        const mName = u.name.toLowerCase().includes(q);
        const mEmail = (u.email || "").toLowerCase().includes(q);
        if (!mUser && !mName && !mEmail) return false;
      }
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (statusFilter !== "all" && u.status !== statusFilter) return false;
      return true;
    });
  }, [users, search, roleFilter, statusFilter]);

  // Stats
  const stats = useMemo(() => {
    return {
      total: users.length,
      admins: users.filter((u) => u.role === "admin").length,
      managers: users.filter((u) => u.role === "manager").length,
      members: users.filter((u) => u.role === "member").length,
      active: users.filter((u) => u.status === "active").length,
    };
  }, [users]);

  return (
    <div className="flex flex-col flex-1 min-w-0 min-h-screen bg-zinc-50/50 dark:bg-zinc-950/50">
      <Header />

      <div className="flex-1 p-6 md:p-8 max-w-[1550px] w-full mx-auto space-y-6">
        {/* Page Top Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400">
                Phân Quyền & Quản Trị
              </span>
              <span className="text-xs text-zinc-400">Database Turso Cloud</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              Quản Trị Người Dùng & Phân Quyền
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Quản lý danh sách nhân viên, phân quyền Quản trị viên (Admin), Quản lý (Manager) và Nhân viên (Member).
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              onClick={() => {
                if (!isAdmin) {
                  setLoginModalOpen(true);
                } else {
                  setCreateModalOpen(true);
                }
              }}
              className="h-9 px-3.5 text-xs bg-blue-600 hover:bg-blue-700 text-white font-semibold gap-1.5 shadow-xs"
            >
              <UserPlus className="h-4 w-4" />
              <span>Thêm Người Dùng Mới</span>
            </Button>
          </div>
        </div>

        {/* Admin Permission Alert Banner */}
        {!isAdmin ? (
          <div className="p-4 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-amber-900 dark:text-amber-200">
                  Bạn đang xem với vai trò: <span className="uppercase">{user?.role || "Khách"}</span> ({user?.name || "Chưa đăng nhập"})
                </p>
                <p className="text-amber-700 dark:text-amber-300 mt-0.5">
                  Chỉ tài khoản Quản trị viên (Admin) mới có quyền tạo và quản lý tài khoản thành viên. Vui lòng đăng nhập bằng tài khoản có thẩm quyền Quản trị.
                </p>
              </div>
            </div>
            <Button
              size="sm"
              onClick={() => setLoginModalOpen(true)}
              className="h-8 text-xs bg-amber-600 hover:bg-amber-700 text-white font-semibold shrink-0 cursor-pointer"
            >
              Đăng nhập tài khoản Admin
            </Button>
          </div>
        ) : (
          <div className="p-3.5 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 flex items-center gap-3 text-xs">
            <CheckCircle className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div>
              <p className="font-bold text-emerald-900 dark:text-emerald-200">
                Xác thực thành công: Bạn đang đăng nhập với quyền Admin (@{user?.username})
              </p>
              <p className="text-emerald-700 dark:text-emerald-300 text-[11px]">
                Bạn có toàn quyền tạo tài khoản cấp thấp hơn (Manager, Member) và quản lý trạng thái truy cập trên database Turso.
              </p>
            </div>
          </div>
        )}

        {/* User Summary Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 rounded-xl shadow-2xs flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-zinc-500 uppercase">Tổng tài khoản</p>
              <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mt-0.5">{stats.total}</p>
            </div>
            <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
              <Users className="h-5 w-5" />
            </div>
          </div>

          <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 rounded-xl shadow-2xs flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400 uppercase">Quản trị viên (Admin)</p>
              <p className="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-0.5">{stats.admins}</p>
            </div>
            <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400">
              <Shield className="h-5 w-5" />
            </div>
          </div>

          <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 rounded-xl shadow-2xs flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-amber-600 dark:text-amber-400 uppercase">Quản lý (Manager)</p>
              <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-0.5">{stats.managers}</p>
            </div>
            <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400">
              <Briefcase className="h-5 w-5" />
            </div>
          </div>

          <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 rounded-xl shadow-2xs flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 uppercase">Nhân viên (Member)</p>
              <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">{stats.members}</p>
            </div>
            <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
              <UserCheck className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-2xs">
          <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[280px]">
            <div className="relative w-64 max-w-full">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-zinc-400" />
              <Input
                placeholder="Tìm theo tên đăng nhập, họ tên, email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 h-8 text-xs bg-zinc-50 dark:bg-zinc-800/60"
              />
            </div>

            <Select value={roleFilter} onValueChange={(val) => val && setRoleFilter(val)}>
              <SelectTrigger className="h-8 text-xs w-44 bg-zinc-50 dark:bg-zinc-800/60">
                <span>
                  {{
                    all: "Tất cả quyền hạn",
                    admin: "Quản trị viên (Admin)",
                    manager: "Quản lý (Manager)",
                    member: "Nhân viên (Member)",
                  }[roleFilter] || "Phân quyền"}
                </span>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả quyền hạn</SelectItem>
                <SelectItem value="admin">Quản trị viên (Admin)</SelectItem>
                <SelectItem value="manager">Quản lý (Manager)</SelectItem>
                <SelectItem value="member">Nhân viên (Member)</SelectItem>
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={(val) => val && setStatusFilter(val)}>
              <SelectTrigger className="h-8 text-xs w-40 bg-zinc-50 dark:bg-zinc-800/60">
                <span>
                  {{
                    all: "Tất cả trạng thái",
                    active: "Đang hoạt động",
                    inactive: "Đã vô hiệu hóa",
                  }[statusFilter] || "Trạng thái"}
                </span>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả trạng thái</SelectItem>
                <SelectItem value="active">Đang hoạt động</SelectItem>
                <SelectItem value="inactive">Đã vô hiệu hóa</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-400">
              Tổng số <span className="font-semibold text-zinc-700 dark:text-zinc-200">{filteredUsers.length}</span> người dùng
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={fetchUsers}
              className="h-8 w-8 p-0 text-zinc-400 hover:text-zinc-700"
              title="Làm mới"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </div>

        {/* Users Table */}
        <div className="rounded-xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-900/80 text-zinc-500 font-semibold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Người Dùng</th>
                  <th className="py-3 px-4">Tên Đăng Nhập</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Quyền Hạn (Role)</th>
                  <th className="py-3 px-4 text-center">Tasks Đảm Nhận</th>
                  <th className="py-3 px-4">Trạng Thái</th>
                  <th className="py-3 px-4 text-right">Hành Động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                {filteredUsers.map((u) => {
                  const isCurrent = user?.id === u.id;
                  return (
                    <tr
                      key={u.id}
                      className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40 transition-colors"
                    >
                      {/* Name & Avatar */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8 border border-zinc-200 dark:border-zinc-700">
                            <AvatarImage src={u.avatar || undefined} />
                            <AvatarFallback>{u.name?.slice(0, 2).toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                              {u.name}
                              {isCurrent && (
                                <span className="text-[10px] bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300 px-1.5 py-0.2 rounded font-bold">
                                  Bạn
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-zinc-400">
                              Tham gia {new Date(u.created_at).toLocaleDateString("vi-VN")}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Username */}
                      <td className="py-3 px-4 whitespace-nowrap font-mono text-zinc-600 dark:text-zinc-300 font-medium">
                        @{u.username}
                      </td>

                      {/* Email */}
                      <td className="py-3 px-4 whitespace-nowrap text-zinc-600 dark:text-zinc-400">
                        {u.email || <span className="text-zinc-400 italic">Chưa có email</span>}
                      </td>

                      {/* Role Badge */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <Badge
                          variant="outline"
                          className={`text-[11px] font-semibold uppercase px-2 py-0.5 ${
                            u.role === "admin"
                              ? "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800"
                              : u.role === "manager"
                              ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800"
                              : "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-800"
                          }`}
                        >
                          {u.role === "admin" ? "Quản trị viên" : u.role === "manager" ? "Quản lý" : "Nhân viên"}
                        </Badge>
                      </td>

                      {/* Assigned Tasks */}
                      <td className="py-3 px-4 whitespace-nowrap text-center">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 font-medium text-[11px] text-zinc-700 dark:text-zinc-300">
                          <span className="font-bold text-blue-600 dark:text-blue-400">{u.active_tasks || 0}</span>
                          <span className="text-zinc-400">/ {u.total_tasks || 0} tasks</span>
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                            u.status === "active"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900"
                              : "bg-zinc-100 text-zinc-500 border border-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              u.status === "active" ? "bg-emerald-500 animate-pulse" : "bg-zinc-400"
                            }`}
                          />
                          {u.status === "active" ? "Hoạt động" : "Vô hiệu hóa"}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(u)}
                            className="p-1.5 rounded-md text-zinc-400 hover:text-blue-600 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                            title="Sửa thông tin / Đổi mật khẩu"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleStatus(u)}
                            className={`p-1.5 rounded-md transition-colors ${
                              u.status === "active"
                                ? "text-zinc-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/30"
                                : "text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                            }`}
                            title={u.status === "active" ? "Khóa tài khoản" : "Kích hoạt tài khoản"}
                          >
                            {u.status === "active" ? (
                              <Lock className="h-3.5 w-3.5" />
                            ) : (
                              <Unlock className="h-3.5 w-3.5" />
                            )}
                          </button>

                          {!isCurrent && (
                            <button
                              type="button"
                              onClick={() => handleDeleteUser(u)}
                              className="p-1.5 rounded-md text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                              title="Xóa tài khoản"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Create User Dialog */}
      <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
        <DialogContent className="sm:max-w-md bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 shadow-2xl">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-blue-100 dark:bg-blue-950/60 rounded-lg text-blue-600 dark:text-blue-400">
                <UserPlus className="h-4 w-4" />
              </div>
              <DialogTitle className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                Tạo Tài Khoản Người Dùng Mới
              </DialogTitle>
            </div>
            <DialogDescription className="text-xs text-zinc-500">
              Admin tạo tài khoản cho nhân viên cấp thấp hơn để tham gia quản lý công việc trên CRM.
            </DialogDescription>
          </DialogHeader>

          {createError && (
            <div className="p-2.5 bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900 text-xs rounded-md">
              {createError}
            </div>
          )}

          <form onSubmit={handleCreateUser} className="space-y-3 text-xs">
            <div className="space-y-1">
              <Label className="text-xs font-medium">
                Tên đăng nhập (Username) <span className="text-red-500">*</span>
              </Label>
              <Input
                placeholder="ví dụ: hoa_dev, nam_sales"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                className="h-9"
                required
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-medium">
                Mật khẩu ban đầu <span className="text-red-500">*</span>
              </Label>
              <Input
                type="password"
                placeholder="Tối thiểu 6 ký tự"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="h-9"
                required
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-medium">
                Họ và tên hiển thị <span className="text-red-500">*</span>
              </Label>
              <Input
                placeholder="ví dụ: Nguyễn Văn Nam"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="h-9"
                required
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-medium">Địa chỉ Email</Label>
              <Input
                type="email"
                placeholder="nam.nguyen@komoberi.vn"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="h-9"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-medium">Phân quyền (Cấp bậc tài khoản)</Label>
              <Select value={newRole} onValueChange={(val) => val && setNewRole(val)}>
                <SelectTrigger className="h-9">
                  <span>
                    {{
                      member: "Nhân viên (Member)",
                      manager: "Quản lý (Manager)",
                      admin: "Quản trị viên (Admin)",
                    }[newRole] || newRole}
                  </span>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="member">
                    <div className="flex flex-col">
                      <span className="font-medium text-blue-600">Nhân viên (Member)</span>
                      <span className="text-[10px] text-zinc-400">Thực hiện và cập nhật tiến độ tasks</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="manager">
                    <div className="flex flex-col">
                      <span className="font-medium text-amber-600">Quản lý (Manager)</span>
                      <span className="text-[10px] text-zinc-400">Phân bổ task, quản lý thành viên</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="admin">
                    <div className="flex flex-col">
                      <span className="font-medium text-rose-600">Quản trị viên (Admin)</span>
                      <span className="text-[10px] text-zinc-400">Toàn quyền hệ thống & tạo tài khoản</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateModalOpen(false)}
                className="h-8 text-xs"
              >
                Hủy
              </Button>
              <Button
                type="submit"
                disabled={createLoading}
                className="h-8 text-xs bg-blue-600 hover:bg-blue-700 text-white font-medium gap-1.5"
              >
                {createLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Tạo Tài Khoản
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="sm:max-w-md bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-zinc-900 dark:text-zinc-100">
              Chỉnh Sửa Người Dùng: @{editingUser?.username}
            </DialogTitle>
            <DialogDescription className="text-xs text-zinc-500">
              Cập nhật thông tin tài khoản, quyền hạn hoặc đổi mật khẩu mới.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveEdit} className="space-y-3 text-xs">
            <div className="space-y-1">
              <Label className="text-xs font-medium">Họ và tên</Label>
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="h-9"
                required
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-medium">Email</Label>
              <Input
                type="email"
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                className="h-9"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-medium">Phân quyền</Label>
              <Select value={editRole} onValueChange={(val) => val && setEditRole(val)}>
                <SelectTrigger className="h-9">
                  <span>
                    {{
                      member: "Nhân viên (Member)",
                      manager: "Quản lý (Manager)",
                      admin: "Quản trị viên (Admin)",
                    }[editRole] || editRole}
                  </span>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="member">Nhân viên (Member)</SelectItem>
                  <SelectItem value="manager">Quản lý (Manager)</SelectItem>
                  <SelectItem value="admin">Quản trị viên (Admin)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1 pt-2 border-t border-zinc-200 dark:border-zinc-800">
              <Label className="text-xs font-medium flex items-center gap-1.5">
                <KeyRound className="h-3.5 w-3.5 text-amber-500" />
                Đổi mật khẩu mới (Bỏ trống nếu giữ nguyên)
              </Label>
              <Input
                type="password"
                placeholder="Nhập mật khẩu mới nếu muốn đổi"
                value={editPassword}
                onChange={(e) => setEditPassword(e.target.value)}
                className="h-9"
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditModalOpen(false)}
                className="h-8 text-xs"
              >
                Hủy
              </Button>
              <Button
                type="submit"
                disabled={editLoading}
                className="h-8 text-xs bg-blue-600 hover:bg-blue-700 text-white font-medium gap-1.5"
              >
                {editLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Lưu Thay Đổi
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <LoginModal open={loginModalOpen} onOpenChange={setLoginModalOpen} />

      {/* Status Toggle Confirmation Popup */}
      <ConfirmDialog
        open={!!statusConfirmUser}
        onOpenChange={(open) => !open && setStatusConfirmUser(null)}
        title={
          statusConfirmUser?.status === "active"
            ? `Khóa tài khoản @${statusConfirmUser?.username}`
            : `Kích hoạt tài khoản @${statusConfirmUser?.username}`
        }
        description={
          <div className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
            <p>
              Bạn có chắc chắn muốn{" "}
              <strong className="text-zinc-900 dark:text-zinc-100 font-semibold">
                {statusConfirmUser?.status === "active" ? "tạm khóa" : "kích hoạt lại"}
              </strong>{" "}
              tài khoản của{" "}
              <strong className="text-zinc-900 dark:text-zinc-100 font-semibold">
                {statusConfirmUser?.name} (@{statusConfirmUser?.username})
              </strong>
              ?
            </p>
            <p className="text-zinc-500 dark:text-zinc-400">
              {statusConfirmUser?.status === "active"
                ? "Người dùng này sẽ bị thu hồi phiên làm việc và không thể đăng nhập vào hệ thống cho tới khi được kích hoạt lại."
                : "Người dùng này sẽ có thể đăng nhập và truy cập hệ thống ngay lập tức."}
            </p>
          </div>
        }
        confirmText={statusConfirmUser?.status === "active" ? "Tạm khóa tài khoản" : "Kích hoạt tài khoản"}
        cancelText="Hủy bỏ"
        variant={statusConfirmUser?.status === "active" ? "warning" : "success"}
        loading={statusLoading}
        onConfirm={executeToggleStatus}
      />

      {/* Delete User Confirmation Popup */}
      <ConfirmDialog
        open={!!deleteConfirmUser}
        onOpenChange={(open) => !open && setDeleteConfirmUser(null)}
        title={`Xác nhận xóa tài khoản @${deleteConfirmUser?.username}`}
        description={
          <div className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
            <p>
              Bạn có chắc chắn muốn xóa vĩnh viễn tài khoản của{" "}
              <strong className="text-zinc-900 dark:text-zinc-100 font-semibold">
                {deleteConfirmUser?.name} (@{deleteConfirmUser?.username})
              </strong>
              ?
            </p>
            <p className="text-red-500 dark:text-red-400 font-medium">
              Cảnh báo: Toàn bộ thông tin tài khoản và phân quyền sẽ bị xóa hoàn toàn khỏi cơ sở dữ liệu và không thể hoàn tác!
            </p>
          </div>
        }
        confirmText="Xóa vĩnh viễn"
        cancelText="Hủy bỏ"
        variant="danger"
        loading={deleteLoading}
        onConfirm={executeDeleteUser}
      />

      {/* Notice/Alert Modal */}
      <ConfirmDialog
        open={noticeModal.open}
        onOpenChange={(open) => setNoticeModal((prev) => ({ ...prev, open }))}
        title={noticeModal.title}
        description={noticeModal.message}
        confirmText="Đã hiểu"
        cancelText="Đóng"
        variant={noticeModal.variant || "warning"}
        onConfirm={() => setNoticeModal((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}
