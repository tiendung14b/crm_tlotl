"use client";

import React, { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { useAuth } from "@/components/auth/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Cloud,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Save,
  Key,
  Folder,
  Eye,
  EyeOff,
  Sparkles,
  Zap,
  Server,
  Lock,
} from "lucide-react";

export default function AdminSettingsPage() {
  const { user } = useAuth();
  const [cloudName, setCloudName] = useState("dixxfsshj");
  const [apiKey, setApiKey] = useState("315326923829376");
  const [apiSecret, setApiSecret] = useState("WvyrN70XVe0uR1VFDJOdkzDX6iU");
  const [folder, setFolder] = useState("komoberi_crm");

  const [showSecret, setShowSecret] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAdmin = user?.role === "admin";

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/settings");
      if (res.ok) {
        const data = await res.json();
        if (data.settings) {
          setCloudName(data.settings.cloudName || "dixxfsshj");
          setApiKey(data.settings.apiKey || "315326923829376");
          setApiSecret(data.settings.apiSecret || "WvyrN70XVe0uR1VFDJOdkzDX6iU");
          setFolder(data.settings.folder || "komoberi_crm");
        }
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);
    setError(null);

    try {
      const res = await fetch("/api/admin/settings/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cloudName, apiKey, apiSecret }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setTestResult({
          success: true,
          message: "Kết nối Cloudinary thành công! API Key & Secret hợp lệ.",
        });
      } else {
        setTestResult({
          success: false,
          message: data.error || "Không thể kết nối đến Cloudinary",
        });
      }
    } catch (err: any) {
      setTestResult({
        success: false,
        message: err.message || "Lỗi máy chủ khi thử kết nối",
      });
    } finally {
      setTesting(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaveSuccess(false);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cloudName, apiKey, apiSecret, folder }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 4000);
      } else {
        setError(data.error || "Lỗi khi lưu cấu hình");
      }
    } catch (err: any) {
      setError(err.message || "Lỗi máy chủ");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col flex-1 min-w-0 min-h-screen bg-zinc-50/50 dark:bg-zinc-950/50">
      <Header />

      <div className="flex-1 p-6 md:p-8 max-w-[1200px] w-full mx-auto space-y-6">
        {/* Header Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400">
                Cài Đặt Hệ Thống
              </span>
              <span className="text-xs text-zinc-400">Lưu động vào Turso Database</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
              <Cloud className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              Cấu Hình Cloudinary & Lưu Trữ Ảnh
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Quản trị viên có thể thay đổi linh hoạt thông số Cloudinary mà không cần sửa code hay build lại ứng dụng.
            </p>
          </div>
        </div>

        {/* Access Warning if not admin */}
        {!isAdmin && (
          <div className="p-4 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 flex items-center gap-3 text-xs">
            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />
            <div>
              <p className="font-bold text-amber-900 dark:text-amber-200">
                Quyền hạn bị hạn chế
              </p>
              <p className="text-amber-700 dark:text-amber-300">
                Chỉ tài khoản Quản trị viên (Admin) mới có quyền chỉnh sửa cài đặt Cloudinary của hệ thống.
              </p>
            </div>
          </div>
        )}

        {/* Main Settings Form Card */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Left: Settings Form */}
          <div className="md:col-span-2 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/90 dark:border-zinc-800 shadow-xs p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
                  <Server className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    Thông Số API Cloudinary
                  </h3>
                  <p className="text-[11px] text-zinc-400">
                    Được áp dụng cho tất cả tính năng upload ảnh task, avatar và comment.
                  </p>
                </div>
              </div>
              <Badge variant="outline" className="text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200">
                Đang kích hoạt
              </Badge>
            </div>

            {error && (
              <div className="p-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-xs text-red-600 dark:text-red-400 rounded-lg">
                {error}
              </div>
            )}

            {saveSuccess && (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-700 dark:text-emerald-400 rounded-lg flex items-center gap-2 font-medium">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Đã lưu cấu hình mới vào Turso Database thành công!
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              {/* Cloud Name */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Cloud Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  value={cloudName}
                  onChange={(e) => setCloudName(e.target.value)}
                  placeholder="ví dụ: dixxfsshj"
                  disabled={!isAdmin || loading}
                  className="h-10 text-xs font-mono"
                  required
                />
                <span className="text-[11px] text-zinc-400">
                  Tên định danh đám mây Cloudinary của bạn.
                </span>
              </div>

              {/* API Key */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  API Key / Token <span className="text-red-500">*</span>
                </Label>
                <Input
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="ví dụ: 315326923829376"
                  disabled={!isAdmin || loading}
                  className="h-10 text-xs font-mono"
                  required
                />
              </div>

              {/* API Secret */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  API Secret <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Input
                    type={showSecret ? "text" : "password"}
                    value={apiSecret}
                    onChange={(e) => setApiSecret(e.target.value)}
                    placeholder="ví dụ: WvyrN70XVe0uR1VFDJOdkzDX6iU"
                    disabled={!isAdmin || loading}
                    className="h-10 text-xs font-mono pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowSecret(!showSecret)}
                    className="absolute right-3 top-2.5 text-zinc-400 hover:text-zinc-600"
                  >
                    {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Upload Folder */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Thư Mục Lưu Trữ Mặc Định (Folder)
                </Label>
                <Input
                  value={folder}
                  onChange={(e) => setFolder(e.target.value)}
                  placeholder="komoberi_crm"
                  disabled={!isAdmin || loading}
                  className="h-10 text-xs font-mono"
                />
                <span className="text-[11px] text-zinc-400">
                  Thư mục gốc gom nhóm ảnh task và avatar trên Cloudinary.
                </span>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleTestConnection}
                  disabled={testing || !cloudName || !apiKey || !apiSecret}
                  className="h-9 text-xs font-medium gap-1.5"
                >
                  {testing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Zap className="h-3.5 w-3.5 text-amber-500" />
                  )}
                  Kiểm Tra Kết Nối Cloudinary
                </Button>

                <Button
                  type="submit"
                  disabled={!isAdmin || saving || loading}
                  className="h-9 px-5 text-xs bg-blue-600 hover:bg-blue-700 text-white font-semibold gap-1.5"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <Save className="h-3.5 w-3.5" />
                  Lưu Cấu Hình
                </Button>
              </div>

              {/* Test Result feedback */}
              {testResult && (
                <div
                  className={`p-3.5 rounded-xl border text-xs flex items-start gap-2.5 ${
                    testResult.success
                      ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 text-emerald-800 dark:text-emerald-300"
                      : "bg-red-50 dark:bg-red-950/40 border-red-200 text-red-800 dark:text-red-300"
                  }`}
                >
                  {testResult.success ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="font-semibold">{testResult.message}</p>
                    {testResult.success && (
                      <p className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-0.5">
                        Cloudinary API phản hồi trạng thái: <span className="font-mono">status: ok</span>
                      </p>
                    )}
                  </div>
                </div>
              )}
            </form>
          </div>

          {/* Right: Cloudinary Quick Info & Instructions */}
          <div className="space-y-4 text-xs">
            <div className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-zinc-900 dark:text-zinc-100 font-bold">
                <Sparkles className="h-4 w-4 text-blue-600" />
                <span>Cơ Chế Hoạt Động</span>
              </div>
              <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed text-[11px]">
                Khi Admin lưu cấu hình, thông số được ghi trực tiếp vào bảng <span className="font-mono font-semibold text-blue-600">system_settings</span> trên database <strong>Turso LibSQL</strong>.
              </p>
              <ul className="space-y-2 text-[11px] text-zinc-500">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Áp dụng tức thời cho mọi tính năng đính kèm ảnh mà không cần khởi động lại server.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Ảnh task và avatar cá nhân được lưu trữ CDN an toàn, tối ưu tốc độ tải.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Hỗ trợ các định dạng PNG, JPG, WebP, GIF và SVG.</span>
                </li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-zinc-100/70 dark:bg-zinc-900/40 border border-zinc-200/80 dark:border-zinc-800 text-[11px] text-zinc-500 space-y-2">
              <p className="font-semibold text-zinc-700 dark:text-zinc-300">Cấu hình sẵn có:</p>
              <p className="font-mono text-[10px] break-all bg-white dark:bg-zinc-950 p-2 rounded border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400">
                cloudinary://315326923829376:***@dixxfsshj
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
