"use client";

import React, { useEffect, useState } from "react";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import {
  AlertCircle,
  Calendar,
  MapPin,
  Phone,
  Plus,
  Users,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DealRecord } from "@/lib/db";
import {
  DEAL_STAGES,
  DealStageId,
  formatDateVi,
  formatShortVND,
  getDaysSince,
} from "@/lib/sales-constants";

interface KanbanBoardProps {
  deals: DealRecord[];
  onMoveDeal: (dealId: string, targetStage: DealStageId, targetIndex: number) => void;
  onOpenDeal: (dealId: string) => void;
  onAddDealInStage?: (stage: DealStageId) => void;
}

export function KanbanBoard({
  deals,
  onMoveDeal,
  onOpenDeal,
  onAddDealInStage,
}: KanbanBoardProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleDragEnd = (result: DropResult) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return;
    }

    onMoveDeal(
      draggableId,
      destination.droppableId as DealStageId,
      destination.index
    );
  };

  if (!mounted) {
    return (
      <div className="h-full flex items-center justify-center text-sm text-zinc-400">
        Đang khởi tạo bảng Kanban...
      </div>
    );
  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="flex gap-4 h-full overflow-x-auto pb-4 items-start">
        {DEAL_STAGES.map((stage) => {
          const stageDeals = deals.filter((d) => d.stage === stage.id);
          const stageSum = stageDeals.reduce(
            (acc, d) => acc + Number(d.value_vnd || 0),
            0
          );

          return (
            <div
              key={stage.id}
              className={`w-[300px] shrink-0 flex flex-col max-h-full rounded-xl bg-zinc-100/80 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800 border-t-4 ${stage.headerBg}`}
            >
              {/* Column Header */}
              <div className="p-3.5 border-b border-zinc-200/70 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/60 rounded-t-lg shrink-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`size-2 rounded-full shrink-0 ${stage.dotClass}`} />
                    <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                      {stage.title}
                    </h3>
                    <span className="text-[11px] font-medium px-1.5 py-0.5 rounded-md bg-zinc-200/70 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                      {stageDeals.length}
                    </span>
                  </div>
                  {onAddDealInStage && (
                    <button
                      type="button"
                      onClick={() => onAddDealInStage(stage.id)}
                      title={`Thêm cơ hội vào "${stage.title}"`}
                      className="p-1 rounded-md text-zinc-400 hover:text-zinc-700 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors"
                    >
                      <Plus className="size-4" />
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between text-[11px] text-zinc-500 mt-1.5">
                  <span>Xác suất: {stage.probability}%</span>
                  <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                    {formatShortVND(stageSum)}
                  </span>
                </div>
              </div>

              {/* Droppable Area */}
              <Droppable droppableId={stage.id}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`flex-1 overflow-y-auto p-2.5 space-y-2.5 min-h-[120px] transition-colors ${
                      snapshot.isDraggingOver
                        ? "bg-blue-50/60 dark:bg-blue-950/20"
                        : ""
                    }`}
                  >
                    {stageDeals.map((deal, index) => {
                      const daysIdle = getDaysSince(deal.last_interaction_at);
                      const isStale =
                        deal.stage !== "won" &&
                        deal.stage !== "lost" &&
                        daysIdle >= 7;

                      return (
                        <Draggable
                          key={deal.id}
                          draggableId={deal.id}
                          index={index}
                        >
                          {(dragProvided, dragSnapshot) => (
                            <div
                              ref={dragProvided.innerRef}
                              {...dragProvided.draggableProps}
                              {...dragProvided.dragHandleProps}
                              onClick={() => onOpenDeal(deal.id)}
                              className={`p-3.5 rounded-xl bg-white dark:bg-zinc-900 border transition-all cursor-pointer select-none ${
                                dragSnapshot.isDragging
                                  ? "shadow-xl border-blue-400 rotate-1"
                                  : isStale
                                    ? "border-rose-200 dark:border-rose-900/60 hover:border-rose-400 shadow-xs"
                                    : "border-zinc-200/90 dark:border-zinc-800 hover:border-blue-400 shadow-xs"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 mb-1.5">
                                <span className="text-[11px] font-mono font-medium text-zinc-400">
                                  {deal.code}
                                </span>
                                {isStale && (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400">
                                    <AlertCircle className="size-3" />
                                    {daysIdle}d chưa chăm sóc
                                  </span>
                                )}
                              </div>

                              <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 leading-snug line-clamp-2">
                                {deal.title}
                              </h4>

                              {deal.customer_name && (
                                <div className="mt-2 flex items-center justify-between gap-2 text-xs text-zinc-600 dark:text-zinc-300">
                                  <span className="font-medium truncate">
                                    {deal.customer_name}
                                  </span>
                                  {deal.customer_phone && (
                                    <span className="text-[11px] text-zinc-400 inline-flex items-center gap-1 shrink-0">
                                      <Phone className="size-3" />
                                      {deal.customer_phone}
                                    </span>
                                  )}
                                </div>
                              )}

                              {(deal.destination || deal.pax_count > 0) && (
                                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                                  {deal.destination && (
                                    <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                                      <MapPin className="size-3 text-blue-500" />
                                      {deal.destination}
                                    </span>
                                  )}
                                  <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                                    <Users className="size-3 text-emerald-500" />
                                    {deal.pax_count} khách
                                  </span>
                                </div>
                              )}

                              <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-2">
                                <div>
                                  <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                                    {formatShortVND(deal.value_vnd)}
                                  </div>
                                  {deal.expected_close_date && (
                                    <div className="text-[10px] text-zinc-400 flex items-center gap-1">
                                      <Calendar className="size-2.5" />
                                      {formatDateVi(deal.expected_close_date)}
                                    </div>
                                  )}
                                </div>

                                {deal.owner_name && (
                                  <Avatar
                                    className="size-6 border border-zinc-200 dark:border-zinc-700"
                                    title={deal.owner_name}
                                  >
                                    <AvatarImage src={deal.owner_avatar || undefined} />
                                    <AvatarFallback className="text-[10px]">
                                      {deal.owner_name.slice(0, 1)}
                                    </AvatarFallback>
                                  </Avatar>
                                )}
                              </div>
                            </div>
                          )}
                        </Draggable>
                      );
                    })}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          );
        })}
      </div>
    </DragDropContext>
  );
}
