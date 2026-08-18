"use client";

import { Header } from "@/components/Header";
import { KPICards } from "@/components/dashboard/KPICards";
import { ChartsSection } from "@/components/dashboard/ChartsSection";
import { ActionableWidgets } from "@/components/dashboard/ActionableWidgets";

export default function ExecutiveDashboard() {
  return (
    <div className="flex flex-col flex-1 min-w-0 h-full bg-zinc-50/50 dark:bg-zinc-950/50">
      <Header />
      
      <div className="flex-1 p-6 md:p-8 overflow-y-auto">
        <div className="max-w-[1400px] mx-auto flex flex-col gap-8">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 mb-2 tracking-tight">Executive Dashboard Tổng Quan</h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">Hiệu suất kinh doanh, chiến dịch marketing và chất lượng CSKH.</p>
          </div>

          <KPICards />
          
          <ChartsSection />
          
          <ActionableWidgets />
          
        </div>
      </div>
    </div>
  );
}
