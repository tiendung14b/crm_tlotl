"use client";

import { Header } from "@/components/Header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CampaignList } from "@/components/marketing/CampaignList";
import { CampaignReport } from "@/components/marketing/CampaignReport";
import { Megaphone, PieChart } from "lucide-react";

export default function MarketingCampaignsPage() {
  return (
    <div className="flex flex-col flex-1 min-w-0 h-full bg-zinc-50/50 dark:bg-zinc-950/50">
      <Header />
      
      <div className="flex-1 flex flex-col p-6 md:p-8 overflow-hidden">
        <div className="mb-6 shrink-0">
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">Chiến dịch Tiếp thị (Marketing)</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">Quản lý ngân sách, khách hàng tiềm năng và đo lường hiệu quả các chiến dịch quảng cáo.</p>
        </div>

        <Tabs defaultValue="list" className="flex flex-col flex-1 overflow-hidden">
          <div className="border-b dark:border-zinc-800 shrink-0 mb-4">
            <TabsList className="bg-transparent w-full justify-start h-auto p-0 rounded-none gap-6">
              <TabsTrigger 
                value="list" 
                className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:text-blue-600 dark:data-[state=active]:text-blue-400 rounded-none h-10 px-1 text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300 transition-colors bg-transparent border-b-2 border-transparent"
              >
                <Megaphone className="h-4 w-4 mr-2" /> Danh sách Chiến dịch
              </TabsTrigger>
              <TabsTrigger 
                value="report" 
                className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:text-blue-600 dark:data-[state=active]:text-blue-400 rounded-none h-10 px-1 text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300 transition-colors bg-transparent border-b-2 border-transparent"
              >
                <PieChart className="h-4 w-4 mr-2" /> Phân tích & Báo cáo
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="list" className="flex-1 overflow-hidden m-0 focus-visible:outline-none flex flex-col">
            <CampaignList />
          </TabsContent>

          <TabsContent value="report" className="flex-1 overflow-hidden m-0 focus-visible:outline-none flex flex-col">
            <CampaignReport />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
