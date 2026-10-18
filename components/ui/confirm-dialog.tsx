"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle, AlertCircle, Info, Trash2, CheckCircle2, Loader2, X } from "lucide-react";

export type ConfirmVariant = "danger" | "warning" | "info" | "primary" | "success";

export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  variant?: ConfirmVariant;
  icon?: React.ReactNode;
  loading?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel?: () => void;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmText = "Xác nhận",
  cancelText = "Hủy bỏ",
  variant = "danger",
  icon,
  loading: externalLoading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const [internalLoading, setInternalLoading] = useState(false);
  const isLoading = externalLoading || internalLoading;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open && !isLoading) {
        handleCancel();
      }
    };
    if (open) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, isLoading]);

  if (!open) return null;

  const handleCancel = () => {
    if (isLoading) return;
    onCancel?.();
    onOpenChange(false);
  };

  const handleConfirm = async () => {
    if (isLoading) return;
    try {
      setInternalLoading(true);
      await onConfirm();
    } catch (err) {
      console.error("Confirmation action failed:", err);
    } finally {
      setInternalLoading(false);
    }
  };

  const getVariantStyles = () => {
    switch (variant) {
      case "danger":
        return {
          iconBg: "bg-red-500/10 text-red-600 dark:bg-red-500/20 dark:text-red-400 border border-red-200/50 dark:border-red-900/50",
          icon: icon || <Trash2 className="size-5" />,
          confirmButton: "bg-red-600 hover:bg-red-700 text-white shadow-sm shadow-red-500/20 focus-visible:ring-red-500",
        };
      case "warning":
        return {
          iconBg: "bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400 border border-amber-200/50 dark:border-amber-900/50",
          icon: icon || <AlertTriangle className="size-5" />,
          confirmButton: "bg-amber-600 hover:bg-amber-700 text-white shadow-sm shadow-amber-500/20 focus-visible:ring-amber-500",
        };
      case "success":
        return {
          iconBg: "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-900/50",
          icon: icon || <CheckCircle2 className="size-5" />,
          confirmButton: "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-500/20 focus-visible:ring-emerald-500",
        };
      case "info":
      case "primary":
      default:
        return {
          iconBg: "bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400 border border-blue-200/50 dark:border-blue-900/50",
          icon: icon || <Info className="size-5" />,
          confirmButton: "bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-500/20 focus-visible:ring-blue-500",
        };
    }
  };

  const currentVariant = getVariantStyles();

  return (
    <div className="fixed inset-0 z-[250] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity animate-in fade-in duration-200"
        onClick={handleCancel}
      />

      {/* Dialog Card */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        className="relative w-full max-w-md rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 shadow-2xl overflow-hidden z-[260] animate-in fade-in zoom-in-95 duration-200 p-6"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={handleCancel}
          disabled={isLoading}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50"
        >
          <X className="size-4" />
          <span className="sr-only">Đóng</span>
        </button>

        <div className="flex items-start gap-4">
          {/* Icon Badge */}
          <div
            className={`size-11 rounded-2xl flex items-center justify-center shrink-0 ${currentVariant.iconBg}`}
          >
            {currentVariant.icon}
          </div>

          {/* Text Content */}
          <div className="flex-1 min-w-0 pt-0.5 space-y-2">
            <h3
              id="confirm-dialog-title"
              className="text-base font-bold text-zinc-900 dark:text-zinc-100 tracking-tight"
            >
              {title}
            </h3>
            <div className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed font-normal">
              {description}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-6 flex items-center justify-end gap-2.5 pt-4 border-t border-zinc-100 dark:border-zinc-800/80">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCancel}
            disabled={isLoading}
            className="h-9 px-4 text-xs font-medium rounded-xl border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
          >
            {cancelText}
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleConfirm}
            disabled={isLoading}
            className={`h-9 px-4 text-xs font-semibold rounded-xl transition-all duration-150 flex items-center gap-1.5 ${currentVariant.confirmButton}`}
          >
            {isLoading && <Loader2 className="size-3.5 animate-spin" />}
            {confirmText}
          </Button>
        </div>
      </div>
    </div>
  );
}
