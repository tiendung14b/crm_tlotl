"use client";

import { useState, useEffect } from "react";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { Clock, AlertCircle } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export interface Deal {
  id: string;
  name: string;
  company: string;
  value: number;
  date: string;
  owner: string;
  avatar: string;
  isForgotten?: boolean;
  forgottenDays?: number;
}

export interface KanbanColumn {
  id: string;
  title: string;
  prob: number; // Probability %
  deals: Deal[];
}

interface KanbanBoardProps {
  initialColumns: KanbanColumn[];
  onOpenDeal: (dealId: string) => void;
  onColumnsChange: (columns: KanbanColumn[]) => void;
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value);
};

export function KanbanBoard({ initialColumns, onOpenDeal, onColumnsChange }: KanbanBoardProps) {
  const [columns, setColumns] = useState<KanbanColumn[]>(initialColumns);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Update local state when parent props change (if needed)
  useEffect(() => {
    setColumns(initialColumns);
  }, [initialColumns]);

  const onDragEnd = (result: DropResult) => {
    const { source, destination } = result;

    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const sourceColIndex = columns.findIndex((col) => col.id === source.droppableId);
    const destColIndex = columns.findIndex((col) => col.id === destination.droppableId);

    const sourceCol = columns[sourceColIndex];
    const destCol = columns[destColIndex];

    const sourceDeals = [...sourceCol.deals];
    const destDeals = source.droppableId === destination.droppableId ? sourceDeals : [...destCol.deals];

    const [removed] = sourceDeals.splice(source.index, 1);
    destDeals.splice(destination.index, 0, removed);

    const newColumns = [...columns];
    newColumns[sourceColIndex] = { ...sourceCol, deals: sourceDeals };
    
    if (source.droppableId !== destination.droppableId) {
      newColumns[destColIndex] = { ...destCol, deals: destDeals };
    }

    setColumns(newColumns);
    onColumnsChange(newColumns);
  };

  if (!isMounted) return <div className="flex-1 flex items-center justify-center">Loading board...</div>;

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="flex h-full gap-4 overflow-x-auto pb-4">
        {columns.map((column) => {
          const totalValue = column.deals.reduce((acc, deal) => acc + deal.value, 0);

          return (
            <div key={column.id} className="flex flex-col w-[320px] shrink-0 bg-zinc-100/50 dark:bg-zinc-900/30 rounded-xl">
              {/* Column Header */}
              <div className="p-3 border-b border-zinc-200 dark:border-zinc-800">
                <div className="flex justify-between items-center mb-1">
                  <h3 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">{column.title}</h3>
                  <Badge variant="secondary" className="bg-white dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 shadow-sm font-medium">
                    {column.prob}%
                  </Badge>
                </div>
                <div className="flex justify-between items-center text-xs text-zinc-500 dark:text-zinc-400">
                  <span>{column.deals.length} deals</span>
                  <span className="font-medium">{formatCurrency(totalValue)}</span>
                </div>
              </div>

              {/* Droppable Area */}
              <Droppable droppableId={column.id}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`flex-1 p-2 space-y-2 overflow-y-auto transition-colors ${
                      snapshot.isDraggingOver ? "bg-zinc-200/50 dark:bg-zinc-800/50 rounded-b-xl" : ""
                    }`}
                    style={{ minHeight: "150px" }}
                  >
                    {column.deals.map((deal, index) => (
                      <Draggable key={deal.id} draggableId={deal.id} index={index}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            onClick={() => onOpenDeal(deal.id)}
                            className={`p-3 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-sm cursor-grab active:cursor-grabbing hover:border-blue-300 dark:hover:border-blue-700 transition-colors ${
                              snapshot.isDragging ? "shadow-md ring-2 ring-blue-500/20" : ""
                            }`}
                          >
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="font-medium text-sm text-zinc-900 dark:text-zinc-100 leading-tight">{deal.name}</h4>
                            </div>
                            <div className="text-xs text-zinc-500 dark:text-zinc-400 mb-3">{deal.company}</div>
                            
                            {deal.isForgotten && (
                              <div className="flex items-center gap-1 mt-2 mb-3 text-[11px] font-medium text-amber-600 dark:text-amber-500 bg-amber-50 dark:bg-amber-900/20 px-2 py-1 rounded-md w-fit">
                                <AlertCircle className="h-3 w-3" />
                                Không có tương tác {deal.forgottenDays} ngày
                              </div>
                            )}

                            <div className="flex justify-between items-end mt-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/50">
                              <div>
                                <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">{formatCurrency(deal.value)}</div>
                                <div className="text-[10px] text-zinc-400 mt-0.5 flex items-center gap-1">
                                  <Clock className="h-3 w-3" /> {deal.date}
                                </div>
                              </div>
                              <Avatar className="h-6 w-6 ring-2 ring-white dark:ring-zinc-950">
                                <AvatarFallback className="text-[10px] bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400">
                                  {deal.avatar}
                                </AvatarFallback>
                              </Avatar>
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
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
