"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { List, KanbanSquare } from "lucide-react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { KanbanBoard, KanbanColumn } from "@/components/deals/KanbanBoard";
import { DealsTableView } from "@/components/deals/DealsTableView";

const initialData: KanbanColumn[] = [
  {
    id: "stage-1",
    title: "Mới tiếp cận",
    prob: 10,
    deals: [
      { id: "DL-101", name: "Gói dịch vụ Basic", company: "Alpha Startup", value: 15000000, date: "15/08/2026", owner: "Alice S.", avatar: "A" },
      { id: "DL-102", name: "Tư vấn thiết kế", company: "Beta Design", value: 20000000, date: "12/08/2026", owner: "Bob M.", avatar: "B", isForgotten: true, forgottenDays: 14 },
    ],
  },
  {
    id: "stage-2",
    title: "Khảo sát nhu cầu",
    prob: 25,
    deals: [
      { id: "DL-103", name: "Triển khai CRM", company: "Gamma Retail", value: 55000000, date: "10/08/2026", owner: "Charlie D.", avatar: "C" },
    ],
  },
  {
    id: "stage-3",
    title: "Báo giá / Demo",
    prob: 50,
    deals: [
      { id: "DL-104", name: "Q3 Marketing Campaign", company: "Global Media", value: 32500000, date: "05/08/2026", owner: "Bob M.", avatar: "B" },
      { id: "DL-105", name: "SaaS Platform Setup", company: "Startup Hub", value: 18000000, date: "02/08/2026", owner: "Charlie D.", avatar: "C", isForgotten: true, forgottenDays: 7 },
    ],
  },
  {
    id: "stage-4",
    title: "Thương lượng",
    prob: 80,
    deals: [
      { id: "DL-106", name: "Enterprise License Upgrade", company: "TechCorp Inc.", value: 45000000, date: "01/08/2026", owner: "Alice S.", avatar: "A" },
    ],
  },
  {
    id: "stage-5",
    title: "Chốt Won",
    prob: 100,
    deals: [
      { id: "DL-107", name: "Data Migration Service", company: "FinTech Solutions", value: 25000000, date: "15/07/2026", owner: "Alice S.", avatar: "A" },
    ],
  },
];

export default function DealsPage() {
  const router = useRouter();
  const [view, setView] = useState<"kanban" | "table">("kanban");
  const [columns, setColumns] = useState<KanbanColumn[]>(initialData);

  return (
    <div className="flex flex-col flex-1 min-w-0 h-full bg-zinc-50/50 dark:bg-zinc-950/50">
      <Header />
      
      <div className="flex-1 flex flex-col p-6 md:p-8 overflow-hidden">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 shrink-0">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">Pipeline Cơ hội (Deals)</h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">Theo dõi tiến độ, trạng thái và giá trị dự kiến của các thương vụ.</p>
          </div>
          
          <div className="flex items-center gap-2 bg-zinc-100 dark:bg-zinc-900 p-1 rounded-lg border dark:border-zinc-800">
            <Button 
              variant={view === "kanban" ? "secondary" : "ghost"} 
              size="sm" 
              className={`h-8 ${view === "kanban" ? "bg-white dark:bg-zinc-800 shadow-sm" : "text-zinc-500"}`}
              onClick={() => setView("kanban")}
            >
              <KanbanSquare className="h-4 w-4 mr-2" /> Kanban
            </Button>
            <Button 
              variant={view === "table" ? "secondary" : "ghost"} 
              size="sm" 
              className={`h-8 ${view === "table" ? "bg-white dark:bg-zinc-800 shadow-sm" : "text-zinc-500"}`}
              onClick={() => setView("table")}
            >
              <List className="h-4 w-4 mr-2" /> Danh sách
            </Button>
          </div>
        </div>

        {/* Content Area - Uses flex-1 to take remaining height, overflow-hidden to keep kanban scrolling inside */}
        <div className="flex-1 overflow-hidden">
          {view === "kanban" ? (
            <KanbanBoard 
              initialColumns={columns} 
              onColumnsChange={setColumns}
              onOpenDeal={(id) => router.push(`/sales/deals/${id}`)}
            />
          ) : (
            <div className="h-full overflow-y-auto pb-4">
              <DealsTableView 
                columns={columns} 
                onOpenDeal={(id) => router.push(`/sales/deals/${id}`)} 
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
