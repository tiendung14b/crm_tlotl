"use client";

import { useState } from "react";
import { Header } from "@/components/Header";
import { TicketTable } from "@/components/support/TicketTable";
import { TicketDetailDrawer } from "@/components/support/TicketDetailDrawer";

export default function TicketsPage() {
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);

  return (
    <div className="flex flex-col flex-1 min-w-0 h-full bg-zinc-50/50 dark:bg-zinc-950/50">
      <Header />
      
      <div className="flex-1 flex flex-col p-6 md:p-8 overflow-hidden">
        <div className="mb-6 shrink-0">
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">Hỗ trợ Khách hàng (Tickets)</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">Quản lý và theo dõi tiến độ xử lý khiếu nại, hỗ trợ kỹ thuật theo thời hạn cam kết (SLA).</p>
        </div>

        <TicketTable onRowClick={(id) => setSelectedTicketId(id)} />
      </div>

      <TicketDetailDrawer 
        isOpen={!!selectedTicketId}
        onClose={() => setSelectedTicketId(null)}
        ticketId={selectedTicketId}
      />
    </div>
  );
}
