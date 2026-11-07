"use client";

import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  MapPin,
  Star,
  Sparkles,
  ExternalLink,
  Loader2,
  Clock,
  Compass,
  ArrowRight,
} from "lucide-react";

interface SimilarPlacesModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  baseLocationId: string | null;
  baseLocationName?: string;
  onSelectDetail: (id: string) => void;
}

export function SimilarPlacesModal({
  open,
  onOpenChange,
  baseLocationId,
  baseLocationName,
  onSelectDetail,
}: SimilarPlacesModalProps) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open && baseLocationId) {
      setLoading(true);
      setError(null);

      fetch(`/api/recommender/similar/${encodeURIComponent(baseLocationId)}?top_k=4`)
        .then((res) => res.json())
        .then((res) => {
          if (res.error) throw new Error(res.error);
          setData(res.data || []);
        })
        .catch((err) => {
          console.error(err);
          setError(err.message || "Không thể tải danh sách địa điểm tương tự");
        })
        .finally(() => setLoading(false));
    } else {
      setData([]);
    }
  }, [open, baseLocationId]);

  if (!open) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] flex flex-col p-0 overflow-hidden bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-2xl">
        <DialogHeader className="p-6 pb-4 border-b border-zinc-100 dark:border-zinc-900 bg-gradient-to-r from-blue-50/70 to-indigo-50/40 dark:from-zinc-900 dark:to-zinc-950">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-600 text-white shadow-md shadow-blue-500/20">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                Địa Điểm Có Phong Cách Tương Đồng
              </DialogTitle>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Thuật toán Item-to-Item Cosine Similarity dựa trên không gian thuộc tính & ngữ nghĩa phản hồi từ:{" "}
                <span className="font-semibold text-blue-600 dark:text-blue-400">
                  {baseLocationName || "Địa điểm hiện tại"}
                </span>
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
              <span className="text-xs text-zinc-500">Đang tính toán vector tương đồng giữa các địa điểm...</span>
            </div>
          ) : error ? (
            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-600">
              {error}
            </div>
          ) : data.length === 0 ? (
            <div className="text-center py-12 text-xs text-zinc-400">
              Không tìm thấy địa điểm tương tự phù hợp.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {data.map((item: any) => (
                <div
                  key={item.location_id}
                  className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 overflow-hidden hover:border-blue-300 dark:hover:border-blue-800/80 hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div className="relative h-32 w-full bg-zinc-800">
                    <img
                      src={item.image_url || "https://images.unsplash.com/photo-1528127269322-539801943592?w=600"}
                      alt={item.location_name}
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        (e.target as any).src = "https://images.unsplash.com/photo-1528127269322-539801943592?w=600";
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

                    <div className="absolute top-2 left-2 flex items-center gap-1">
                      <Badge className="bg-blue-600 text-white text-[10px] font-semibold border-none">
                        #{item.rank}
                      </Badge>
                      <Badge variant="outline" className="bg-black/60 text-white text-[10px] border-white/20">
                        {item.city || "Việt Nam"}
                      </Badge>
                    </div>

                    <div className="absolute top-2 right-2 bg-emerald-500/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs">
                      {item.match_percentage ? `${item.match_percentage}% tương đồng` : "Tương đồng"}
                    </div>

                    <div className="absolute bottom-2 left-3 right-3 text-white text-xs font-bold truncate">
                      {item.location_name}
                    </div>
                  </div>

                  <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                    <div className="space-y-1.5">
                      {item.address && (
                        <p className="text-[11px] text-zinc-500 flex items-center gap-1 truncate">
                          <MapPin className="h-3 w-3 text-red-500 shrink-0" />
                          <span>{item.address}</span>
                        </p>
                      )}

                      {/* Top activities */}
                      {item.top_activities?.length > 0 && (
                        <div className="flex items-center gap-1 flex-wrap pt-1">
                          {item.top_activities.slice(0, 3).map((act: string, idx: number) => (
                            <Badge
                              key={idx}
                              variant="secondary"
                              className="text-[9px] px-1.5 py-0 font-normal bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
                            >
                              {act}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                      <div className="flex items-center gap-1 text-amber-500 text-xs font-bold">
                        <Star className="h-3 w-3 fill-current" />
                        <span>{item.rating || 4.5}</span>
                      </div>

                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950/40 p-1 px-2"
                        onClick={() => {
                          onOpenChange(false);
                          onSelectDetail(item.location_id);
                        }}
                      >
                        Chi tiết <ArrowRight className="h-3 w-3 ml-1" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
