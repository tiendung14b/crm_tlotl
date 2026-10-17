"use client";

import React, { useState, useCallback } from "react";
import Cropper, { Area } from "react-easy-crop";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, ZoomIn, ZoomOut, RotateCw, Check, X } from "lucide-react";
import { getCroppedImg, PixelCrop } from "@/lib/cropImage";

interface AvatarCropModalProps {
  open: boolean;
  imageSrc: string | null;
  onClose: () => void;
  onCropComplete: (croppedBlob: Blob) => Promise<void>;
}

export function AvatarCropModal({
  open,
  imageSrc,
  onClose,
  onCropComplete,
}: AvatarCropModalProps) {
  const [crop, setCrop] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<PixelCrop | null>(null);
  const [saving, setSaving] = useState(false);

  const onCropChange = (crop: { x: number; y: number }) => {
    setCrop(crop);
  };

  const onZoomChange = (zoom: number) => {
    setZoom(zoom);
  };

  const onCropCompleteCallback = useCallback(
    (_croppedArea: Area, croppedAreaPixels: Area) => {
      setCroppedAreaPixels(croppedAreaPixels);
    },
    []
  );

  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  const handleSave = async () => {
    if (!imageSrc || !croppedAreaPixels) return;

    setSaving(true);
    try {
      const croppedBlob = await getCroppedImg(imageSrc, croppedAreaPixels, rotation);
      await onCropComplete(croppedBlob);
      onClose();
    } catch (err) {
      console.error("Error cropping image:", err);
      alert("Đã có lỗi xảy ra khi cắt ảnh. Vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && !saving && onClose()}>
      <DialogContent className="sm:max-w-md max-w-[95vw] p-0 overflow-hidden bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 shadow-2xl">
        <DialogHeader className="p-4 border-b border-zinc-200 dark:border-zinc-800">
          <DialogTitle className="text-base font-semibold text-zinc-900 dark:text-zinc-100 flex items-center justify-between">
            <span>Cắt ảnh đại diện</span>
          </DialogTitle>
        </DialogHeader>

        {/* Cropper Container */}
        <div className="relative w-full h-80 bg-zinc-950 select-none">
          {imageSrc && (
            <Cropper
              image={imageSrc}
              crop={crop}
              zoom={zoom}
              rotation={rotation}
              aspect={1}
              cropShape="round"
              showGrid={false}
              onCropChange={onCropChange}
              onZoomChange={onZoomChange}
              onCropComplete={onCropCompleteCallback}
              classes={{
                containerClassName: "relative w-full h-full",
                cropAreaClassName: "border-2 border-white/80 shadow-[0_0_0_9999px_rgba(0,0,0,0.65)]",
              }}
            />
          )}
        </div>

        {/* Controls */}
        <div className="p-4 space-y-4 bg-zinc-50/50 dark:bg-zinc-900/50 border-t border-zinc-200/80 dark:border-zinc-800">
          {/* Zoom slider */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(1, z - 0.2))}
              className="text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 p-1 rounded-md transition-colors"
              title="Thu nhỏ"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(3, z + 0.2))}
              className="text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 p-1 rounded-md transition-colors"
              title="Phóng to"
            >
              <ZoomIn className="h-4 w-4" />
            </button>

            {/* Rotate button */}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRotate}
              className="h-8 px-2.5 ml-2 text-xs gap-1.5 shrink-0"
              title="Xoay ảnh 90 độ"
            >
              <RotateCw className="h-3.5 w-3.5" />
              <span>Xoay</span>
            </Button>
          </div>

          <p className="text-[11px] text-zinc-500 text-center">
            Kéo để căn chỉnh vị trí khuôn mặt. Ảnh sẽ được cắt thành hình tròn như trên Facebook.
          </p>
        </div>

        {/* Footer Actions */}
        <DialogFooter className="p-4 border-t border-zinc-200 dark:border-zinc-800 flex justify-end gap-2 bg-white dark:bg-zinc-900">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={saving}
            className="text-xs h-9"
          >
            Hủy
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleSave}
            disabled={saving || !imageSrc}
            className="text-xs h-9 bg-blue-600 hover:bg-blue-700 text-white gap-1.5"
          >
            {saving ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Đang xử lý & lưu...</span>
              </>
            ) : (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Lưu ảnh đại diện</span>
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
