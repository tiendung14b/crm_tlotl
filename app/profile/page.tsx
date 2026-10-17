"use client";

import React, { useState, useEffect, useRef } from "react";
import { Header } from "@/components/Header";
import { useAuth } from "@/components/auth/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Camera,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Save,
  KeyRound,
  User,
  Mail,
  Phone,
  Briefcase,
  Calendar,
  CheckSquare,
  Shield,
  CloudUpload,
} from "lucide-react";

import { AvatarCropModal } from "@/components/profile/AvatarCropModal";

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [savingInfo, setSavingInfo] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // Avatar crop modal states
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [imageToCrop, setImageToCrop] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [bio, setBio] = useState("");
  const [phone, setPhone] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");

  // Password states
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Feedback messages
  const [infoSuccess, setInfoSuccess] = useState(false);
  const [infoError, setInfoError] = useState<string | null>(null);
  const [passSuccess, setPassSuccess] = useState(false);
  const [passError, setPassError] = useState<string | null>(null);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/profile");
      if (res.ok) {
        const data = await res.json();
        if (data.profile) {
          setProfile(data.profile);
          setName(data.profile.name || "");
          setEmail(data.profile.email || "");
          setBio(data.profile.bio || "");
          setPhone(data.profile.phone || "");
          setAvatarUrl(data.profile.avatar || "");
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setInfoError("Vui lòng chọn file hình ảnh (JPG, PNG, WebP)");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setImageToCrop(reader.result as string);
      setCropModalOpen(true);
    };
    reader.readAsDataURL(file);

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleCropComplete = async (croppedBlob: Blob) => {
    setUploadingAvatar(true);
    setInfoError(null);

    try {
      const formData = new FormData();
      formData.append("file", croppedBlob, "avatar.jpg");
      formData.append("folder", "avatars");

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const uploadData = await uploadRes.json();
      if (uploadRes.ok && uploadData.url) {
        setAvatarUrl(uploadData.url);

        // Auto update avatar in profile
        await fetch("/api/profile", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            email,
            avatar: uploadData.url,
            bio,
            phone,
          }),
        });

        await refreshUser();
        setInfoSuccess(true);
        setTimeout(() => setInfoSuccess(false), 3000);
      } else {
        setInfoError(uploadData.error || "Tải ảnh lên Cloudinary thất bại");
      }
    } catch (err: any) {
      setInfoError(err.message || "Lỗi tải ảnh");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingInfo(true);
    setInfoError(null);
    setInfoSuccess(false);

    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim() || null,
          avatar: avatarUrl,
          bio: bio.trim() || null,
          phone: phone.trim() || null,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setInfoSuccess(true);
        await refreshUser();
        setTimeout(() => setInfoSuccess(false), 4000);
      } else {
        setInfoError(data.error || "Không thể cập nhật hồ sơ");
      }
    } catch (err: any) {
      setInfoError(err.message || "Lỗi kết nối máy chủ");
    } finally {
      setSavingInfo(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError(null);
    setPassSuccess(false);

    if (newPassword !== confirmPassword) {
      setPassError("Mật khẩu mới và xác nhận mật khẩu không khớp");
      return;
    }

    if (newPassword.length < 6) {
      setPassError("Mật khẩu mới phải có ít nhất 6 ký tự");
      return;
    }

    setSavingPassword(true);

    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          avatar: avatarUrl,
          bio,
          phone,
          currentPassword,
          newPassword,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setPassSuccess(true);
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setTimeout(() => setPassSuccess(false), 4000);
      } else {
        setPassError(data.error || "Đổi mật khẩu thất bại");
      }
    } catch (err: any) {
      setPassError(err.message || "Lỗi máy chủ");
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="flex flex-col flex-1 min-w-0 min-h-screen bg-zinc-50/50 dark:bg-zinc-950/50">
      <Header />

      <div className="flex-1 p-6 md:p-8 max-w-[1200px] w-full mx-auto space-y-6">
        {/* Profile Banner Card */}
        <div className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs overflow-hidden">
          {/* Cover gradient */}
          <div className="h-32 bg-linear-to-r from-blue-600 via-indigo-600 to-purple-600 relative">
            <div className="absolute inset-0 bg-black/10" />
          </div>

          {/* User Info Bar */}
          <div className="px-6 pb-6 pt-0 relative flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              {/* Avatar with Camera upload trigger */}
              <div className="relative group shrink-0">
                <Avatar className="h-24 w-24 border-4 border-white dark:border-zinc-900 shadow-md">
                  <AvatarImage src={avatarUrl || undefined} />
                  <AvatarFallback className="text-xl font-bold bg-blue-100 text-blue-700">
                    {(name || user?.name || "U").slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>

                {/* Upload overlay */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingAvatar}
                  className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white transition-opacity cursor-pointer"
                  title="Thay đổi ảnh đại diện (Tải lên Cloudinary)"
                >
                  {uploadingAvatar ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <>
                      <Camera className="h-5 w-5" />
                      <span className="text-[9px] font-medium mt-0.5">Đổi ảnh</span>
                    </>
                  )}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarFileChange}
                  className="hidden"
                />
              </div>

              {/* Name & Role */}
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">{name || user?.name}</h1>
                  <Badge
                    variant="outline"
                    className={`text-[10px] uppercase font-semibold ${
                      user?.role === "admin"
                        ? "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400"
                        : user?.role === "manager"
                        ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400"
                        : "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-400"
                    }`}
                  >
                    {user?.role === "admin" ? "Quản trị viên" : user?.role === "manager" ? "Quản lý" : "Nhân viên"}
                  </Badge>
                </div>
                <p className="text-xs text-zinc-500 font-mono">@{user?.username}</p>
              </div>
            </div>

            {/* Quick stats pills */}
            {profile && (
              <div className="flex items-center gap-3 text-xs">
                <div className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-center">
                  <p className="text-[10px] text-zinc-400 uppercase font-medium">Tổng Task</p>
                  <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">{profile.total_tasks}</p>
                </div>
                <div className="px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-center">
                  <p className="text-[10px] text-blue-500 uppercase font-medium">Đang làm</p>
                  <p className="text-sm font-bold text-blue-600 dark:text-blue-400">{profile.active_tasks}</p>
                </div>
                <div className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-center">
                  <p className="text-[10px] text-emerald-500 uppercase font-medium">Hoàn thành</p>
                  <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{profile.completed_tasks}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Content Section: 2 columns */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left (2 cols): Profile Information */}
          <div className="lg:col-span-2 space-y-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 shadow-xs space-y-5">
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-blue-600" />
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    Thông Tin Cá Nhân
                  </h3>
                </div>
                <span className="text-[11px] text-zinc-400">
                  Cập nhật họ tên, avatar và thông tin liên hệ
                </span>
              </div>

              {infoError && (
                <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-xs text-red-600">
                  {infoError}
                </div>
              )}

              {infoSuccess && (
                <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-700 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  Đã cập nhật thông tin cá nhân thành công!
                </div>
              )}

              <form onSubmit={handleSaveInfo} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Name */}
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">Họ và tên hiển thị <span className="text-red-500">*</span></Label>
                    <Input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Nguyễn Văn A"
                      className="h-10 text-xs"
                      required
                    />
                  </div>

                  {/* Username (read-only) */}
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">Tên đăng nhập (Username)</Label>
                    <Input
                      value={user?.username || ""}
                      disabled
                      className="h-10 text-xs bg-zinc-100 dark:bg-zinc-800 font-mono text-zinc-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Email */}
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">Địa chỉ Email</Label>
                    <Input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="email@komoberi.vn"
                      className="h-10 text-xs"
                    />
                  </div>

                  {/* Phone */}
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">Số điện thoại</Label>
                    <Input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0912 345 678"
                      className="h-10 text-xs"
                    />
                  </div>
                </div>

                {/* Avatar URL / Manual link */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-medium">Link ảnh đại diện (Avatar URL)</Label>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-[11px] text-blue-600 hover:underline flex items-center gap-1"
                    >
                      <CloudUpload className="h-3 w-3" />
                      Tải ảnh từ máy tính lên Cloudinary
                    </button>
                  </div>
                  <Input
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    placeholder="https://res.cloudinary.com/..."
                    className="h-10 text-xs font-mono"
                  />
                </div>

                {/* Bio */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Giới thiệu ngắn / Chức danh (Bio)</Label>
                  <Textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Giới thiệu bản thân, chuyên môn kỹ thuật hoặc trách nhiệm phụ trách..."
                    rows={3}
                    className="text-xs resize-none"
                  />
                </div>

                <div className="pt-2 flex justify-end">
                  <Button
                    type="submit"
                    disabled={savingInfo}
                    className="h-9 px-5 text-xs bg-blue-600 hover:bg-blue-700 text-white font-semibold gap-1.5"
                  >
                    {savingInfo && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <Save className="h-3.5 w-3.5" />
                    Lưu Thay Đổi
                  </Button>
                </div>
              </form>
            </div>
          </div>

          {/* Right (1 col): Change Password & Account Details */}
          <div className="space-y-6">
            {/* Change Password Card */}
            <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 shadow-xs space-y-4">
              <div className="flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
                <KeyRound className="h-4 w-4 text-amber-500" />
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  Đổi Mật Khẩu
                </h3>
              </div>

              {passError && (
                <div className="p-2.5 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-xs text-red-600">
                  {passError}
                </div>
              )}

              {passSuccess && (
                <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-700 flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  Mật khẩu đã được đổi thành công!
                </div>
              )}

              <form onSubmit={handleChangePassword} className="space-y-3.5 text-xs">
                <div className="space-y-1">
                  <Label className="text-xs">Mật khẩu hiện tại</Label>
                  <Input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-9 text-xs"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">Mật khẩu mới</Label>
                  <Input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Tối thiểu 6 ký tự"
                    className="h-9 text-xs"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">Xác nhận mật khẩu mới</Label>
                  <Input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Nhập lại mật khẩu mới"
                    className="h-9 text-xs"
                    required
                  />
                </div>

                <Button
                  type="submit"
                  disabled={savingPassword}
                  className="w-full h-9 text-xs bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 font-semibold gap-1.5 mt-2"
                >
                  {savingPassword && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Cập Nhật Mật Khẩu
                </Button>
              </form>
            </div>

            {/* Account meta card */}
            <div className="p-5 rounded-2xl bg-zinc-100/60 dark:bg-zinc-900/40 border border-zinc-200/80 dark:border-zinc-800 text-xs space-y-2.5">
              <span className="font-semibold text-zinc-700 dark:text-zinc-300 block">
                Thông tin tài khoản:
              </span>
              <div className="space-y-1.5 text-[11px] text-zinc-500">
                <div className="flex justify-between">
                  <span>Mã tài khoản:</span>
                  <span className="font-mono text-zinc-700 dark:text-zinc-300">{user?.id}</span>
                </div>
                <div className="flex justify-between">
                  <span>Quyền hệ thống:</span>
                  <span className="font-semibold text-zinc-700 dark:text-zinc-300 capitalize">{user?.role}</span>
                </div>
                <div className="flex justify-between">
                  <span>Trạng thái:</span>
                  <span className="text-emerald-600 font-semibold">Đang hoạt động</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Facebook-style Avatar Crop Modal */}
      <AvatarCropModal
        open={cropModalOpen}
        imageSrc={imageToCrop}
        onClose={() => {
          setCropModalOpen(false);
          setImageToCrop(null);
        }}
        onCropComplete={handleCropComplete}
      />
    </div>
  );
}
