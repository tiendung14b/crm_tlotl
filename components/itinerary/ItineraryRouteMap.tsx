"use client";

import React, { useEffect, useRef, useState, useMemo } from "react";
import { ScheduleItem } from "@/types/itinerary";
import {
  MapPin,
  Clock,
  Navigation,
  Star,
  RefreshCw,
  Eye,
  Maximize2,
  Minimize2,
  AlertTriangle,
} from "lucide-react";

interface ItineraryRouteMapProps {
  dayNumber: number;
  dayTitle: string;
  totalDistanceKm?: number;
  items: ScheduleItem[];
  onSwapRequest: (item: ScheduleItem) => void;
  onViewDetail: (locationId: string) => void;
}

declare global {
  interface Window {
    L?: any;
  }
}

export function ItineraryRouteMap({
  dayNumber,
  dayTitle,
  totalDistanceKm,
  items,
  onSwapRequest,
  onViewDetail,
}: ItineraryRouteMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersLayerRef = useRef<any>(null);
  const [leafletReady, setLeafletReady] = useState(false);
  const [selectedStopIndex, setSelectedStopIndex] = useState<number>(0);
  const [expanded, setExpanded] = useState(false);

  // Lọc các điểm dừng thực tế (bỏ qua mục transit trung gian) có tọa độ GPS hợp lệ
  const validStops = useMemo(() => {
    const list: Array<{ stopNumber: number; item: ScheduleItem; lat: number; lng: number }> = [];
    let counter = 1;
    for (const it of items) {
      if (it.item_type === "transit") continue;
      const lat = Number(it.details?.latitude);
      const lng = Number(it.details?.longitude);
      if (!Number.isNaN(lat) && !Number.isNaN(lng) && lat !== 0 && lng !== 0) {
        list.push({
          stopNumber: counter,
          item: it,
          lat,
          lng,
        });
        counter += 1;
      }
    }
    return list;
  }, [items]);

  // Nạp thư viện Leaflet từ CDN một lần duy nhất
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.L) {
      setLeafletReady(true);
      return;
    }

    if (!document.getElementById("leaflet-css-cdn")) {
      const link = document.createElement("link");
      link.id = "leaflet-css-cdn";
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }

    const existingScript = document.getElementById("leaflet-js-cdn") as HTMLScriptElement | null;
    if (existingScript) {
      existingScript.addEventListener("load", () => setLeafletReady(true));
      return;
    }

    const script = document.createElement("script");
    script.id = "leaflet-js-cdn";
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.async = true;
    script.onload = () => setLeafletReady(true);
    document.body.appendChild(script);
  }, []);

  // Khởi tạo và vẽ lộ trình + markers lên bản đồ Leaflet
  useEffect(() => {
    if (!leafletReady || !window.L || !mapContainerRef.current || validStops.length === 0) return;

    const L = window.L;

    if (!mapInstanceRef.current) {
      mapInstanceRef.current = L.map(mapContainerRef.current, {
        center: [validStops[0].lat, validStops[0].lng],
        zoom: 13,
        scrollWheelZoom: true,
      });

      L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(mapInstanceRef.current);

      markersLayerRef.current = L.layerGroup().addTo(mapInstanceRef.current);
    }

    const map = mapInstanceRef.current;
    const layerGroup = markersLayerRef.current;
    layerGroup.clearLayers();

    const latLngs: Array<[number, number]> = [];

    validStops.forEach((stop, idx) => {
      const { stopNumber, item, lat, lng } = stop;
      latLngs.push([lat, lng]);

      const isFood = item.item_type === "restaurant";
      const needsOwnFood = Boolean(item.bring_own_food || item.no_nearby_restaurant);
      const bgColor = needsOwnFood ? "#dc2626" : isFood ? "#d97706" : "#4f46e5";

      const iconHtml = `
        <div style="
          width: 32px;
          height: 32px;
          border-radius: 9999px;
          background: ${bgColor};
          color: #ffffff;
          font-weight: 800;
          font-size: 13px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 3px solid #ffffff;
          box-shadow: 0 4px 10px rgba(0,0,0,0.28);
          cursor: pointer;
        ">
          ${stopNumber}
        </div>
      `;

      const customIcon = L.divIcon({
        html: iconHtml,
        className: "custom-itinerary-marker",
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -16],
      });

      const popupContent = `
        <div style="min-width: 230px; max-width: 260px; font-family: system-ui, sans-serif;">
          <div style="font-size: 11px; font-weight: 700; color: ${bgColor}; margin-bottom: 3px;">
            Chặng #${stopNumber} • ${item.time_slot} (${item.visit_duration_label || `${item.estimated_duration_minutes}p`})
          </div>
          <div style="font-size: 14px; font-weight: 800; color: #0f172a; margin-bottom: 4px;">
            ${item.details?.location_name || item.title}
          </div>
          <div style="font-size: 11px; color: #475569; margin-bottom: 6px; line-height: 1.35;">
            ${item.details?.address || ""}
          </div>
          <div style="display: flex; flex-wrap: wrap; gap: 6px; font-size: 11px; font-weight: 600; color: #334155;">
            ${item.distance_from_prev_km ? `<span>📍 Cách điểm trước: ${item.distance_from_prev_km} km</span>` : `<span>🏁 Điểm bắt đầu trong ngày</span>`}
            <span>💰 ${item.price_range || "Miễn phí"}</span>
          </div>
          ${
            needsOwnFood
              ? `<div style="margin-top: 6px; padding: 4px 6px; border-radius: 6px; background: #fef3c7; color: #92400e; font-size: 11px; font-weight: 700;">
                  🎒 Xa nhà hàng - Tự mang đồ ăn nhẹ
                 </div>`
              : ""
          }
        </div>
      `;

      const marker = L.marker([lat, lng], { icon: customIcon }).bindPopup(popupContent);
      marker.on("click", () => {
        setSelectedStopIndex(idx);
      });
      layerGroup.addLayer(marker);
    });

    // Vẽ đường nối lộ trình (Polyline) giữa các chặng
    if (latLngs.length >= 2) {
      const polylineOutline = L.polyline(latLngs, {
        color: "#ffffff",
        weight: 7,
        opacity: 0.85,
      });
      const polylineMain = L.polyline(latLngs, {
        color: "#4f46e5",
        weight: 4,
        opacity: 0.9,
        dashArray: "8, 8",
      });
      layerGroup.addLayer(polylineOutline);
      layerGroup.addLayer(polylineMain);
    }

    // Tự động căn khung nhìn bao trọn toàn bộ lộ trình trong ngày
    setTimeout(() => {
      try {
        map.invalidateSize();
        if (latLngs.length > 1) {
          map.fitBounds(L.latLngBounds(latLngs), { padding: [42, 42], maxZoom: 15 });
        } else if (latLngs.length === 1) {
          map.setView(latLngs[0], 14);
        }
      } catch {}
    }, 80);
  }, [leafletReady, validStops, expanded]);

  // Khi bấm chọn chip địa điểm bên dưới bản đồ -> di chuyển tâm bản đồ đến điểm đó
  const handleFocusStop = (idx: number) => {
    setSelectedStopIndex(idx);
    const stop = validStops[idx];
    if (!stop || !mapInstanceRef.current) return;
    try {
      mapInstanceRef.current.flyTo([stop.lat, stop.lng], 15, { duration: 0.6 });
    } catch {}
  };

  const activeStop = validStops[selectedStopIndex] || validStops[0];

  if (validStops.length === 0) return null;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden mb-4">
      {/* Header Bản Đồ */}
      <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-indigo-600 text-white">
            <Navigation className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <span>Bản Đồ Lộ Trình Ngày {dayNumber}</span>
              <span className="text-slate-500 dark:text-slate-400 font-normal">
                ({validStops.length} điểm &bull; {totalDistanceKm ?? 0} km)
              </span>
            </h4>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Chú giải màu sắc */}
          <div className="hidden sm:flex items-center gap-2.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 inline-block" />
              Tham quan
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-600 inline-block" />
              Quán ăn
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600 inline-block" />
              Tự mang đồ ăn
            </span>
          </div>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-200/70 hover:bg-slate-300/70 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 transition flex items-center gap-1"
          >
            {expanded ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Thu gọn</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Mở rộng</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Khung Bản Đồ Leaflet */}
      <div className="relative">
        <div
          ref={mapContainerRef}
          className={`w-full transition-all duration-300 z-0 ${
            expanded ? "h-[480px]" : "h-[310px]"
          }`}
        />
      </div>

      {/* Thanh chọn nhanh các chặng theo thứ tự 1 -> N */}
      <div className="px-4 py-2.5 bg-slate-50/90 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 overflow-x-auto">
        {validStops.map((stop, idx) => {
          const isSelected = idx === selectedStopIndex;
          const isFood = stop.item.item_type === "restaurant";
          const needsFood = Boolean(stop.item.bring_own_food || stop.item.no_nearby_restaurant);
          return (
            <React.Fragment key={`${stop.stopNumber}-${stop.item.order}`}>
              <button
                type="button"
                onClick={() => handleFocusStop(idx)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold transition shrink-0 flex items-center gap-1.5 border ${
                  isSelected
                    ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                    : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-indigo-400"
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center text-white ${
                    needsFood ? "bg-red-500" : isFood ? "bg-amber-500" : "bg-indigo-500"
                  }`}
                >
                  {stop.stopNumber}
                </span>
                <span className="max-w-[150px] truncate">
                  {stop.item.details?.location_name || stop.item.title}
                </span>
              </button>
              {idx < validStops.length - 1 && (
                <span className="text-slate-400 text-xs font-bold shrink-0">→</span>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Thẻ thông tin chi tiết của Điểm đang chọn trên bản đồ */}
      {activeStop && (
        <div className="p-3.5 sm:px-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            {activeStop.item.details?.image_url && (
              <img
                src={activeStop.item.details.image_url}
                alt={activeStop.item.title}
                className="w-14 h-14 rounded-lg object-cover shrink-0"
              />
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                <span>Chặng #{activeStop.stopNumber}</span>
                <span>&bull;</span>
                <Clock className="w-3 h-3" />
                <span>{activeStop.item.time_slot}</span>
                <span>&bull;</span>
                <span>
                  ⏳{" "}
                  {activeStop.item.visit_duration_label ||
                    `${activeStop.item.estimated_duration_minutes} phút`}
                </span>
                {activeStop.item.distance_from_prev_km ? (
                  <>
                    <span>&bull;</span>
                    <span className="text-emerald-600 dark:text-emerald-400">
                      📍 Cách điểm trước {activeStop.item.distance_from_prev_km} km
                    </span>
                  </>
                ) : null}
              </div>

              <div className="font-bold text-sm text-slate-900 dark:text-white truncate mt-0.5">
                {activeStop.item.title}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {activeStop.item.details?.rating && (
                  <span className="flex items-center gap-0.5 text-amber-600 font-semibold">
                    <Star className="w-3 h-3 fill-amber-500" />
                    {Number(activeStop.item.details.rating).toFixed(1)}
                  </span>
                )}
                <span>💰 {activeStop.item.price_range || "Miễn phí"}</span>
                {activeStop.item.details?.address && (
                  <span className="truncate max-w-xs flex items-center gap-1">
                    <MapPin className="w-3 h-3 shrink-0" />
                    {activeStop.item.details.address}
                  </span>
                )}
              </div>

              {(activeStop.item.bring_own_food || activeStop.item.no_nearby_restaurant) && (
                <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                  <AlertTriangle className="w-3 h-3" />
                  <span>🎒 Lưu ý: Điểm xa nhà hàng - Nhắc khách tự mang đồ ăn nhẹ</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            <button
              type="button"
              onClick={() => onSwapRequest(activeStop.item)}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 transition flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Đổi điểm này</span>
            </button>

            {activeStop.item.details?.location_id &&
              !activeStop.item.details.location_id.startsWith("bring-own-food") && (
                <button
                  type="button"
                  onClick={() => onViewDetail(activeStop.item.details.location_id)}
                  className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 transition flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Chi tiết</span>
                </button>
              )}
          </div>
        </div>
      )}
    </div>
  );
}

