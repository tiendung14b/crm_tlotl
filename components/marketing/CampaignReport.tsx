"use client";

import { TrendingUp, Users, DollarSign, Filter, ArrowRight, BarChart2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

const cplData = [
  { name: "Facebook Ads", value: 120000, fill: "#3b82f6" }, // blue-500
  { name: "Google Ads", value: 180000, fill: "#10b981" }, // emerald-500
  { name: "Email", value: 45000, fill: "#8b5cf6" }, // violet-500
  { name: "SEO", value: 25000, fill: "#f59e0b" }, // amber-500
];

const funnelData = [
  { stage: "Raw Leads", value: 1000, color: "bg-blue-100 dark:bg-blue-900/30", borderColor: "border-blue-200 dark:border-blue-800", textColor: "text-blue-700 dark:text-blue-400" },
  { stage: "Marketing Qualified (MQL)", value: 450, color: "bg-indigo-100 dark:bg-indigo-900/30", borderColor: "border-indigo-200 dark:border-indigo-800", textColor: "text-indigo-700 dark:text-indigo-400" },
  { stage: "Sales Qualified (SQL)", value: 200, color: "bg-purple-100 dark:bg-purple-900/30", borderColor: "border-purple-200 dark:border-purple-800", textColor: "text-purple-700 dark:text-purple-400" },
  { stage: "Chốt Deal (Won)", value: 50, color: "bg-emerald-100 dark:bg-emerald-900/30", borderColor: "border-emerald-200 dark:border-emerald-800", textColor: "text-emerald-700 dark:text-emerald-400" },
];

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value);
};

export function CampaignReport() {
  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Báo cáo hiệu quả Marketing</h2>
        <Button variant="outline" size="sm" className="bg-white dark:bg-zinc-950">
          <Filter className="h-4 w-4 mr-2" /> 30 ngày qua
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-zinc-950 border dark:border-zinc-800 rounded-xl p-5 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="h-10 w-10 rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <DollarSign className="h-5 w-5" />
            </div>
            <span className="text-xs font-medium text-red-500 bg-red-50 dark:bg-red-900/20 px-2 py-1 rounded-full">+12%</span>
          </div>
          <div className="text-2xl font-bold dark:text-zinc-50 mb-1">125.5M ₫</div>
          <div className="text-sm text-zinc-500">Tổng chi phí Marketing</div>
        </div>
        
        <div className="bg-white dark:bg-zinc-950 border dark:border-zinc-800 rounded-xl p-5 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="h-10 w-10 rounded-full bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Users className="h-5 w-5" />
            </div>
            <span className="text-xs font-medium text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-1 rounded-full">+25%</span>
          </div>
          <div className="text-2xl font-bold dark:text-zinc-50 mb-1">1,450</div>
          <div className="text-sm text-zinc-500">Tổng Leads mới</div>
        </div>

        <div className="bg-white dark:bg-zinc-950 border dark:border-zinc-800 rounded-xl p-5 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="h-10 w-10 rounded-full bg-orange-50 dark:bg-orange-900/30 flex items-center justify-center text-orange-600 dark:text-orange-400">
              <TrendingUp className="h-5 w-5" />
            </div>
            <span className="text-xs font-medium text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-1 rounded-full">-5%</span>
          </div>
          <div className="text-2xl font-bold dark:text-zinc-50 mb-1">86,550 ₫</div>
          <div className="text-sm text-zinc-500">Chi phí TB/Lead (CPL)</div>
        </div>

        <div className="bg-white dark:bg-zinc-950 border dark:border-zinc-800 rounded-xl p-5 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="h-10 w-10 rounded-full bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center text-purple-600 dark:text-purple-400">
              <BarChart2 className="h-5 w-5" />
            </div>
            <span className="text-xs font-medium text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-1 rounded-full">+3.2%</span>
          </div>
          <div className="text-2xl font-bold dark:text-zinc-50 mb-1">320%</div>
          <div className="text-sm text-zinc-500">ROI Ước tính</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* CPL Chart */}
        <div className="bg-white dark:bg-zinc-950 border dark:border-zinc-800 rounded-xl p-6 shadow-sm">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-6">Chi phí trên mỗi Lead (CPL) theo Kênh</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cplData} layout="vertical" margin={{ top: 0, right: 30, left: 40, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e4e4e7" className="dark:stroke-zinc-800" />
                <XAxis type="number" tickFormatter={(value) => `${value / 1000}k`} className="text-xs text-zinc-500" stroke="#a1a1aa" />
                <YAxis dataKey="name" type="category" className="text-xs text-zinc-600 dark:text-zinc-300 font-medium" stroke="#a1a1aa" />
                <Tooltip 
                  cursor={{fill: 'transparent'}}
                  contentStyle={{ backgroundColor: '#18181b', borderRadius: '8px', border: 'none', color: '#fff' }}
                  itemStyle={{ color: '#fff' }}
                  formatter={(value: any) => formatCurrency(Number(value))}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={32}>
                  {cplData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Funnel */}
        <div className="bg-white dark:bg-zinc-950 border dark:border-zinc-800 rounded-xl p-6 shadow-sm">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-6">Phễu Chuyển đổi Khách hàng tiềm năng</h3>
          <div className="flex flex-col space-y-2 mt-4 relative">
            {funnelData.map((stage, index) => {
              const maxVal = funnelData[0].value;
              const widthPercent = (stage.value / maxVal) * 100;
              
              let dropOff = 0;
              if (index > 0) {
                const prevVal = funnelData[index - 1].value;
                dropOff = Math.round(((prevVal - stage.value) / prevVal) * 100);
              }

              return (
                <div key={stage.stage} className="relative flex flex-col items-center w-full">
                  {/* Drop off arrow */}
                  {index > 0 && (
                    <div className="flex flex-col items-center justify-center -my-1 z-10">
                      <div className="bg-white dark:bg-zinc-950 border dark:border-zinc-800 text-[10px] font-medium px-2 py-0.5 rounded-full text-red-500 shadow-sm">
                        Rơi rụng {dropOff}%
                      </div>
                      <div className="h-4 w-px bg-zinc-200 dark:bg-zinc-800"></div>
                    </div>
                  )}
                  
                  {/* Stage bar */}
                  <div className="w-full flex justify-center group">
                    <div 
                      className={`relative h-14 rounded-lg flex items-center justify-between px-4 border ${stage.color} ${stage.borderColor} transition-all duration-300 hover:scale-[1.02] cursor-pointer`}
                      style={{ width: `${Math.max(widthPercent, 30)}%` }} // Minimum width to show text
                    >
                      <span className={`text-sm font-semibold truncate ${stage.textColor}`}>{stage.stage}</span>
                      <span className={`text-lg font-bold ${stage.textColor}`}>{stage.value}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// Need to import BarChart2 here as it was used in KPI but imported below
// Oops I'll fix this in the file content.
