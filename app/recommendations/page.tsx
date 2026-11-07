"use client";

import React, { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { LocationDetailModal } from "@/components/locations/LocationDetailModal";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Sparkles,
  MapPin,
  Star,
  Clock,
  Utensils,
  Landmark,
  CheckCircle2,
  Loader2,
  Copy,
  Info,
  Lightbulb,
  Eye,
} from "lucide-react";
import {
  CityType,
  PaceType,
  InspirationPrompt,
  ScheduleItem,
} from "@/types/itinerary";
import { useItinerary } from "@/lib/hooks/useItinerary";

export default function RecommendationsPage() {
  const {
    itinerary,
    loading,
    promptLoading,
    error,
    setError,
    generateRandomPrompt,
    planItinerary,
  } = useItinerary();

  // Form Inputs
  const [description, setDescription] = useState("");
  const [selectedCity, setSelectedCity] = useState<CityType | "all">("Hanoi");
  const [durationDays, setDurationDays] = useState<number>(1);
  const [activeDayTab, setActiveDayTab] = useState<number>(1);
  const [copied, setCopied] = useState(false);

  // Detail Modal
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [detailLocationId, setDetailLocationId] = useState<string | null>(null);

  // Initial plan load
  useEffect(() => {
    const initialText =
      "Một ngày ở Hà Nội thích khám phá phố cổ, ngắm kiến trúc cổ, ăn phở bò truyền thống và thưởng thức cà phê trứng";
    setDescription(initialText);
    planItinerary({
      description: initialText,
      city: "Hanoi",
      days: 1,
      pace: "moderate",
    });
  }, [planItinerary]);

  // Handle Quick Random Prompt Generator
  const handleRandomPrompt = async () => {
    const prompt: InspirationPrompt | null = await generateRandomPrompt(
      selectedCity === "all" ? undefined : selectedCity,
      undefined,
      durationDays
    );

    if (prompt) {
      setDescription(prompt.description);
      if (prompt.recommended_city) {
        setSelectedCity(prompt.recommended_city);
      }
      if (prompt.recommended_duration_days) {
        setDurationDays(prompt.recommended_duration_days);
      }
    }
  };

  // Submit Plan
  const handlePlan = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!description.trim()) {
      setError("Vui lòng nhập mong muốn của bạn về chuyến đi.");
      return;
    }
    setActiveDayTab(1);
    planItinerary({
      description,
      city: selectedCity,
      days: durationDays,
      pace: "moderate",
    });
  };

  // Copy Itinerary Text
  const handleCopyItinerary = () => {
    if (!itinerary) return;
    let text = `🌟 ${itinerary.title} (${itinerary.duration_days} Ngày tại ${itinerary.city})\n\n`;

    itinerary.days.forEach((day) => {
      text += `📅 ${day.day_title}\n`;
      day.schedule_items.forEach((item) => {
        text += ` • [${item.time_slot}] ${item.title} - ${item.activity_suggestion}\n`;
        if (item.details?.address) {
          text += `   📍 Địa chỉ: ${item.details.address}\n`;
        }
      });
      text += "\n";
    });

    if (itinerary.practical_tips?.length > 0) {
      text += `💡 LƯU Ý HỮU ÍCH:\n`;
      itinerary.practical_tips.forEach((tip) => {
        text += ` - ${tip}\n`;
      });
    }

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-20">
      <Header />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
        {/* ========================================================= */}
        {/* INPUT BOX & GENERATE PROMPT (SIMPLE & FOCUSED) */}
        {/* ========================================================= */}
        <section className="p-6 md:p-8 bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
            <h1 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white">
              Lên Lịch Trình Du Lịch &amp; Ẩm Thực
            </h1>

            {/* Nút sinh ý tưởng ngẫu nhiên */}
            <button
              type="button"
              onClick={handleRandomPrompt}
              disabled={promptLoading}
              className="text-xs md:text-sm px-3.5 py-2 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 rounded-xl hover:bg-indigo-100 dark:hover:bg-indigo-900/60 flex items-center gap-1.5 transition font-semibold border border-indigo-200/60 dark:border-indigo-800/60 disabled:opacity-50"
            >
              {promptLoading ? (
                <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
              ) : (
                <span>🎲</span>
              )}
              <span>Gợi ý mô tả mẫu</span>
            </button>
          </div>

          <form onSubmit={handlePlan} className="space-y-4">
            {/* Ô nhập mô tả */}
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Nhập mong muốn của bạn (ví dụ: Một ngày ở Hà Nội thích khám phá phố cổ, ăn phở và cà phê trứng)..."
              className="w-full p-4 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-800 dark:text-slate-100 dark:bg-slate-800/80 text-sm md:text-base leading-relaxed resize-none"
            />

            {/* Thanh điều khiển tối giản */}
            <div className="flex flex-wrap gap-4 items-center pt-1">
              <div>
                <label className="text-xs text-slate-500 dark:text-slate-400 font-bold block mb-1 uppercase tracking-wider">
                  THÀNH PHỐ
                </label>
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value as any)}
                  className="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-2.5 rounded-xl text-sm font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="Hanoi">Hà Nội</option>
                  <option value="Ninh Binh">Ninh Bình</option>
                  <option value="Quang Ninh">Quảng Ninh</option>
                  <option value="Hai Phong">Hải Phòng</option>
                  <option value="all">Tự động nhận diện</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-500 dark:text-slate-400 font-bold block mb-1 uppercase tracking-wider">
                  SỐ NGÀY
                </label>
                <select
                  value={durationDays}
                  onChange={(e) => setDurationDays(Number(e.target.value))}
                  className="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-2.5 rounded-xl text-sm font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value={1}>1 Ngày</option>
                  <option value={2}>2 Ngày 1 Đêm</option>
                  <option value={3}>3 Ngày 2 Đêm</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={loading || !description.trim()}
                className="ml-auto mt-auto px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition shadow-md shadow-indigo-500/20 disabled:opacity-50 text-sm md:text-base flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Đang Lập Lịch Trình...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Tạo Lịch Trình Thông Minh</span>
                  </>
                )}
              </button>
            </div>

            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 text-xs sm:text-sm flex items-center gap-2">
                <Info className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </form>
        </section>

        {/* ========================================================= */}
        {/* GIAO DIỆN KẾT QUẢ LỊCH TRÌNH */}
        {/* ========================================================= */}
        {itinerary && (
          <section className="bg-white dark:bg-slate-900 rounded-2xl p-6 md:p-8 shadow-xl border border-slate-200 dark:border-slate-800 space-y-6">
            {/* Header Lịch Trình */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white">
                  {itinerary.title}
                </h2>
                <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Gồm {itinerary.total_attractions} điểm đến &amp; {itinerary.total_restaurants} quán ăn &bull; Xử lý trong {itinerary.execution_time_ms} ms
                </p>
              </div>

              {/* Nút sao chép lịch trình */}
              <Button
                onClick={handleCopyItinerary}
                variant="outline"
                size="sm"
                className="rounded-xl border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5 self-start sm:self-auto h-9"
              >
                {copied ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span className="text-emerald-600 font-bold">Đã sao chép!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-slate-500" />
                    <span>Sao chép lịch trình</span>
                  </>
                )}
              </Button>
            </div>

            {/* Tabs chọn ngày (nếu lịch trình > 1 ngày) */}
            {itinerary.days.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {itinerary.days.map((day) => (
                  <button
                    key={day.day_number}
                    onClick={() => setActiveDayTab(day.day_number)}
                    className={`px-4 py-2 rounded-xl text-xs md:text-sm font-bold transition shrink-0 ${
                      activeDayTab === day.day_number
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    Ngày {day.day_number}
                  </button>
                ))}
              </div>
            )}

            {/* Chi tiết từng ngày */}
            <div className="space-y-8">
              {itinerary.days
                .filter((d) => (itinerary.days.length > 1 ? d.day_number === activeDayTab : true))
                .map((day) => (
                  <div key={day.day_number} className="bg-slate-50/80 dark:bg-slate-800/40 p-4 sm:p-6 rounded-2xl border border-slate-200/70 dark:border-slate-800">
                    <h3 className="font-bold text-base md:text-lg text-indigo-900 dark:text-indigo-300 mb-6">
                      {day.day_title}
                    </h3>

                    {/* Dòng thời gian Timeline */}
                    <div className="relative border-l-2 border-indigo-400 dark:border-indigo-500/50 ml-3 sm:ml-4 space-y-8 pl-5 sm:pl-7">
                      {day.schedule_items.map((item: ScheduleItem) => {
                        const isFood = item.item_type === "restaurant";

                        return (
                          <div key={item.order} className="relative group">
                            {/* Chấm tròn biểu tượng trên dòng thời gian */}
                            <span
                              className={`absolute -left-[27px] sm:-left-[35px] top-1.5 w-4 h-4 rounded-full border-2 border-white dark:border-slate-900 shadow-sm ${
                                isFood ? "bg-amber-500" : "bg-indigo-600"
                              }`}
                            />

                            {/* Khối nội dung chặng dừng chân */}
                            <div className="bg-white dark:bg-slate-800 rounded-xl p-4 sm:p-5 border border-slate-200/80 dark:border-slate-700 shadow-sm hover:shadow-md transition">
                              <div className="flex flex-col sm:flex-row gap-4">
                                {/* Ảnh thu nhỏ */}
                                {item.details?.image_url && (
                                  <div className="sm:w-36 sm:h-28 h-36 w-full shrink-0 overflow-hidden rounded-lg relative">
                                    <img
                                      src={item.details.image_url}
                                      alt={item.title}
                                      className="w-full h-full object-cover"
                                      loading="lazy"
                                    />
                                    <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/60 text-white text-[10px] font-semibold">
                                      {isFood ? "Quán ăn" : "Tham quan"}
                                    </div>
                                    {item.details.rating && (
                                      <div className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-white/90 dark:bg-slate-900/90 text-amber-500 text-[10px] font-bold flex items-center gap-0.5">
                                        <Star className="w-2.5 h-2.5 fill-amber-500" />
                                        <span>{Number(item.details.rating).toFixed(1)}</span>
                                      </div>
                                    )}
                                  </div>
                                )}

                                {/* Chi tiết */}
                                <div className="flex-1 flex flex-col justify-between">
                                  <div>
                                    <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-1 flex items-center gap-1.5">
                                      <Clock className="w-3 h-3" />
                                      <span>{item.time_slot}</span>
                                      <span>&bull;</span>
                                      <span className={isFood ? "text-amber-600 dark:text-amber-400" : "text-indigo-600 dark:text-indigo-400"}>
                                        {item.category_badge}
                                      </span>
                                    </div>

                                    <h4 className="font-bold text-slate-800 dark:text-slate-100 text-base mb-1">
                                      {item.title}
                                    </h4>

                                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-2">
                                      {item.activity_suggestion}
                                    </p>

                                    {/* Món đặc sắc */}
                                    {isFood && item.details?.top_signature_dishes && item.details.top_signature_dishes.length > 0 && (
                                      <div className="flex flex-wrap gap-1 mb-2">
                                        {item.details.top_signature_dishes.slice(0, 3).map((dish) => (
                                          <span
                                            key={dish}
                                            className="px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 text-[11px] border border-amber-200/50 dark:border-amber-800/40"
                                          >
                                            {dish}
                                          </span>
                                        ))}
                                      </div>
                                    )}

                                    {item.details?.address && (
                                      <div className="text-xs text-slate-400 dark:text-slate-500 flex items-center gap-1 mt-1">
                                        <MapPin className="w-3 h-3 shrink-0" />
                                        <span className="truncate">{item.details.address}</span>
                                      </div>
                                    )}
                                  </div>

                                  {item.details?.location_id && (
                                    <div className="flex justify-end pt-2">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setDetailLocationId(item.details.location_id);
                                          setDetailModalOpen(true);
                                        }}
                                        className="text-xs font-semibold px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 transition flex items-center gap-1"
                                      >
                                        <Eye className="w-3 h-3" />
                                        <span>Chi tiết</span>
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
            </div>

            {/* Lưu ý thực tế */}
            {itinerary.practical_tips && itinerary.practical_tips.length > 0 && (
              <div className="p-4 sm:p-5 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-800/40">
                <h4 className="text-sm font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5 mb-2">
                  <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  Lưu ý hữu ích cho chuyến đi
                </h4>
                <div className="space-y-1.5">
                  {itinerary.practical_tips.map((tip, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                      <span className="text-amber-500 font-bold shrink-0">•</span>
                      <span>{tip}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      {/* Modal chi tiết địa điểm/quán ăn */}
      <LocationDetailModal
        locationId={detailLocationId}
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
        onEditRequested={() => {}}
      />
    </div>
  );
}
