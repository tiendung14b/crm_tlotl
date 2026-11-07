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
  Clock,
  Compass,
  Star,
  ExternalLink,
  Edit,
  Phone,
  Globe,
  Share2,
  Sparkles,
  MessageSquare,
  User,
  Calendar,
  Layers,
  CheckCircle2,
} from "lucide-react";
import { Location } from "@/lib/db";

interface LocationDetailModalProps {
  locationId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEditRequested: (location: Location) => void;
}

export function LocationDetailModal({
  locationId,
  open,
  onOpenChange,
  onEditRequested,
}: LocationDetailModalProps) {
  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeReviewTab, setActiveReviewTab] = useState<"overview" | "reviews">("overview");

  useEffect(() => {
    if (open && locationId) {
      setLoading(true);
      fetch(`/api/locations/${locationId}`)
        .then((res) => res.json())
        .then((res) => {
          if (res.success) {
            setData(res.data);
          }
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    } else {
      setData(null);
    }
  }, [open, locationId]);

  if (!open) return null;

  const loc = data;
  const gallery = loc?.gallery || [];
  const reviews = loc?.reviews || [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl max-h-[92vh] flex flex-col p-0 overflow-hidden bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-2xl">
        {loading || !loc ? (
          <div className="p-16 flex flex-col items-center justify-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
            <span className="text-xs text-zinc-500">Đang tải thông tin địa điểm...</span>
          </div>
        ) : (
          <>
            {/* Header / Cover Banner */}
            <div className="relative h-60 w-full bg-zinc-900 overflow-hidden">
              <img
                src={loc.image_url || "https://images.unsplash.com/photo-1528127269322-539801943592?w=1200"}
                alt={loc.name}
                className="h-full w-full object-cover"
                onError={(e) => {
                  (e.target as any).src = "https://images.unsplash.com/photo-1528127269322-539801943592?w=1200";
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />

              {/* Action buttons on top right */}
              <div className="absolute top-4 right-4 flex items-center gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  className="h-8 text-xs bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md hover:bg-white text-zinc-800 dark:text-zinc-200 cursor-pointer shadow-md"
                  onClick={() => {
                    onOpenChange(false);
                    onEditRequested(loc);
                  }}
                >
                  <Edit className="h-3.5 w-3.5 mr-1.5" /> Chỉnh sửa
                </Button>
              </div>

              {/* Bottom details on banner */}
              <div className="absolute bottom-4 left-6 right-6 flex flex-col gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge className="bg-blue-600/90 text-white text-[11px] font-semibold border-none backdrop-blur-sm">
                    {loc.city || "Việt Nam"}
                  </Badge>
                  <Badge variant="outline" className="bg-black/40 text-white/90 border-white/20 text-[11px]">
                    {loc.location_type === "restaurant" ? "Ẩm thực & Nhà hàng" : "Điểm tham quan"}
                  </Badge>
                  {loc.ticket_price && (
                    <Badge variant="outline" className="bg-emerald-950/60 text-emerald-300 border-emerald-500/30 text-[11px]">
                      {loc.ticket_price}
                    </Badge>
                  )}
                </div>

                <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight drop-shadow-md">
                  {loc.name}
                </h2>

                {loc.address && (
                  <div className="flex items-center gap-1.5 text-xs text-white/80">
                    <MapPin className="h-3.5 w-3.5 text-red-400 shrink-0" />
                    <span className="truncate">{loc.address}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Navigation Bar inside modal */}
            <div className="flex items-center justify-between px-6 py-2.5 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/60">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveReviewTab("overview")}
                  className={`text-xs font-semibold pb-1 border-b-2 transition-all cursor-pointer ${
                    activeReviewTab === "overview"
                      ? "border-blue-600 text-blue-600 dark:text-blue-400"
                      : "border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                  }`}
                >
                  Tổng quan chi tiết
                </button>
                <button
                  type="button"
                  onClick={() => setActiveReviewTab("reviews")}
                  className={`text-xs font-semibold pb-1 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeReviewTab === "reviews"
                      ? "border-blue-600 text-blue-600 dark:text-blue-400"
                      : "border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                  }`}
                >
                  Đánh giá thực tế ({loc.review_count || reviews.length})
                </button>
              </div>

              {/* Rating score badge */}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 text-amber-500 font-bold text-xs bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-md border border-amber-200 dark:border-amber-900">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  <span>{loc.rating_avg || 4.5}</span>
                </div>
                <span className="text-[11px] text-zinc-400">({loc.review_count} reviews)</span>
              </div>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {activeReviewTab === "overview" ? (
                <>
                  {/* AI Sync & Key Details Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-900/50 flex flex-col gap-1">
                      <div className="flex items-center gap-1.5 text-zinc-400 text-[11px]">
                        <Clock className="h-3.5 w-3.5 text-blue-500" /> Giờ mở cửa
                      </div>
                      <span className="font-semibold text-xs text-zinc-900 dark:text-zinc-100">
                        {loc.open_hours || "08:00"} - {loc.close_hours || "18:00"}
                      </span>
                    </div>

                    <div className="p-3.5 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-900/50 flex flex-col gap-1">
                      <div className="flex items-center gap-1.5 text-zinc-400 text-[11px]">
                        <Compass className="h-3.5 w-3.5 text-emerald-500" /> Tọa độ GPS
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs text-zinc-800 dark:text-zinc-200">
                          {loc.latitude && loc.longitude
                            ? `${loc.latitude.toFixed(4)}, ${loc.longitude.toFixed(4)}`
                            : "Chưa cấu hình"}
                        </span>
                        {loc.latitude && loc.longitude && (
                          <a
                            href={`https://www.google.com/maps?q=${loc.latitude},${loc.longitude}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-700 text-xs inline-flex items-center"
                            title="Mở Google Maps"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl border border-blue-200/60 dark:border-blue-900/60 bg-blue-50/40 dark:bg-blue-950/20 flex flex-col gap-1">
                      <div className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 text-[11px] font-semibold">
                        <Sparkles className="h-3.5 w-3.5" /> AI Model ID Link
                      </div>
                      <span className="font-mono text-[11px] text-blue-900 dark:text-blue-200 truncate" title={loc.id}>
                        {loc.id}
                      </span>
                    </div>
                  </div>

                  {/* Description */}
                  {loc.description && (
                    <div className="space-y-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                        Giới thiệu & Điểm đặc sắc
                      </h3>
                      <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-line bg-zinc-50/50 dark:bg-zinc-900/30 p-4 rounded-xl border border-zinc-200/60 dark:border-zinc-800/60">
                        {loc.description}
                      </p>
                    </div>
                  )}

                  {/* Photo Gallery */}
                  {gallery.length > 0 && (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                          Bộ sưu tập hình ảnh ({gallery.length})
                        </h3>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {gallery.map((img: string, idx: number) => (
                          <a
                            key={idx}
                            href={img}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="relative h-28 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 group cursor-zoom-in"
                          >
                            <img
                              src={img}
                              alt={`${loc.name} photo ${idx}`}
                              className="h-full w-full object-cover transition-transform group-hover:scale-110 duration-300"
                            />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Contact / Web links if available */}
                  {(loc.url || loc.website || loc.contact_phone) && (
                    <div className="pt-3 border-t border-zinc-200/60 dark:border-zinc-800 flex flex-wrap items-center gap-4 text-xs text-zinc-500">
                      {loc.url && (
                        <a
                          href={loc.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          <ExternalLink className="h-3.5 w-3.5" /> Xem trang TripAdvisor gốc
                        </a>
                      )}
                      {loc.contact_phone && (
                        <span className="inline-flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5 text-zinc-400" /> {loc.contact_phone}
                        </span>
                      )}
                      {loc.website && (
                        <a
                          href={loc.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-blue-600 hover:underline"
                        >
                          <Globe className="h-3.5 w-3.5" /> Website
                        </a>
                      )}
                    </div>
                  )}
                </>
              ) : (
                /* REVIEWS TAB */
                <div className="space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-zinc-800">
                    <span className="text-xs text-zinc-500">
                      Hiển thị các đánh giá thực tế từ tập dữ liệu huấn luyện:
                    </span>
                    <Badge variant="secondary" className="text-[11px]">
                      {reviews.length} đánh giá đã đồng bộ
                    </Badge>
                  </div>

                  {reviews.length === 0 ? (
                    <div className="text-center py-8 text-xs text-zinc-400">
                      Chưa có đánh giá nào được nhập cho địa điểm này.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {reviews.map((r: any) => (
                        <div
                          key={r.id}
                          className="p-4 rounded-xl border border-zinc-200/70 dark:border-zinc-800/70 bg-zinc-50/50 dark:bg-zinc-900/40 space-y-2 hover:border-zinc-300 transition-colors"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="h-7 w-7 rounded-full bg-blue-100 dark:bg-blue-950 flex items-center justify-center text-blue-600 text-xs font-bold">
                                {(r.author || "U").slice(0, 1).toUpperCase()}
                              </div>
                              <div>
                                <span className="font-semibold text-xs text-zinc-900 dark:text-zinc-100">
                                  {r.author || "Khách du lịch"}
                                </span>
                                {r.country && (
                                  <span className="text-[10px] text-zinc-400 ml-2">({r.country})</span>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <div className="flex items-center text-amber-500 text-xs">
                                {Array.from({ length: 5 }).map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`h-3 w-3 ${
                                      i < Math.round(r.rating || 5)
                                        ? "fill-current text-amber-500"
                                        : "text-zinc-300 dark:text-zinc-700"
                                    }`}
                                  />
                                ))}
                              </div>
                              {r.date && (
                                <span className="text-[10px] text-zinc-400">{r.date}</span>
                              )}
                            </div>
                          </div>

                          {r.title && (
                            <h4 className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                              {r.title}
                            </h4>
                          )}

                          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                            {r.content}
                          </p>

                          <div className="flex items-center justify-between pt-1 text-[10px] text-zinc-400 font-mono">
                            <span>Review ID: {r.id.slice(0, 8)}...</span>
                            {r.group_type && <Badge variant="outline" className="text-[9px] py-0">{r.group_type}</Badge>}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
