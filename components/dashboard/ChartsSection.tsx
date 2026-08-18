"use client";

import { Bar, BarChart, XAxis, YAxis, CartesianGrid, Area, AreaChart, Pie, PieChart, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

// --- Mock Data ---

const funnelData = [
  { stage: "Raw Leads", count: 1200, fill: "var(--color-raw)" },
  { stage: "MQL", count: 850, fill: "var(--color-mql)" },
  { stage: "SQL", count: 420, fill: "var(--color-sql)" },
  { stage: "Closed Won", count: 180, fill: "var(--color-won)" },
];

const funnelConfig = {
  raw: { label: "Raw Leads", color: "#94a3b8" },
  mql: { label: "MQL", color: "#60a5fa" },
  sql: { label: "SQL", color: "#f43f5e" },
  won: { label: "Closed Won", color: "#10b981" },
} satisfies ChartConfig;

const salesData = [
  { month: "Jan", actual: 4000, forecast: 4500 },
  { month: "Feb", actual: 5200, forecast: 4800 },
  { month: "Mar", actual: 6100, forecast: 6000 },
  { month: "Apr", actual: 4800, forecast: 6500 },
  { month: "May", actual: 7500, forecast: 7000 },
  { month: "Jun", actual: 8200, forecast: 7800 },
];

const salesConfig = {
  actual: { label: "Thực tế", color: "#10b981" },
  forecast: { label: "Dự báo", color: "#94a3b8" },
} satisfies ChartConfig;

const leadSourceData = [
  { name: "Landing Page", value: 400, fill: "#3b82f6" },
  { name: "Facebook Ads", value: 300, fill: "#8b5cf6" },
  { name: "Livechat", value: 150, fill: "#f59e0b" },
  { name: "Email", value: 100, fill: "#ec4899" },
  { name: "Sự kiện", value: 50, fill: "#14b8a6" },
];

const leadSourceConfig = {
  value: { label: "Leads" },
} satisfies ChartConfig;


export function ChartsSection() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* 1. Funnel Chart (Horizontal Bar) */}
      <Card className="lg:col-span-1">
        <CardHeader>
          <CardTitle className="text-base">Phễu Chuyển Đổi</CardTitle>
          <CardDescription>Từ Marketing Lead đến Sales Won</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={funnelConfig} className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnelData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="currentColor" className="text-zinc-200 dark:text-zinc-800" />
                <XAxis type="number" hide />
                <YAxis dataKey="stage" type="category" axisLine={false} tickLine={false} tick={{ fill: 'currentColor', fontSize: 12 }} width={80} className="text-zinc-500 dark:text-zinc-400" />
                <ChartTooltip cursor={{ fill: 'transparent' }} content={<ChartTooltipContent />} />
                <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* 2. Sales vs Forecast Area Chart */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="text-base">Doanh Số Thực Tế vs Dự Báo</CardTitle>
          <CardDescription>6 Tháng gần nhất</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={salesConfig} className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-actual)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--color-actual)" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-forecast)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--color-forecast)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-zinc-200 dark:text-zinc-800" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'currentColor', fontSize: 12 }} dy={10} className="text-zinc-500 dark:text-zinc-400" />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: 'currentColor', fontSize: 12 }} dx={-10} className="text-zinc-500 dark:text-zinc-400" />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area type="monotone" dataKey="forecast" stroke="var(--color-forecast)" fillOpacity={1} fill="url(#colorForecast)" strokeDasharray="5 5" />
                <Area type="monotone" dataKey="actual" stroke="var(--color-actual)" fillOpacity={1} fill="url(#colorActual)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* 3. Lead Source Pie Chart */}
      <Card className="lg:col-span-1">
        <CardHeader>
          <CardTitle className="text-base">Nguồn Lead</CardTitle>
          <CardDescription>Phân bổ theo kênh thu thập</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={leadSourceConfig} className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <ChartTooltip content={<ChartTooltipContent />} />
                <Pie
                  data={leadSourceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                  dataKey="value"
                  stroke="none"
                >
                  {leadSourceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </ChartContainer>
          <div className="flex flex-wrap gap-3 justify-center mt-2">
            {leadSourceData.map((item, i) => (
              <div key={i} className="flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-300">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.fill }} />
                {item.name}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      
      {/* Spacer for next elements to be aligned correctly if needed, but grid handles it */}
    </div>
  );
}
