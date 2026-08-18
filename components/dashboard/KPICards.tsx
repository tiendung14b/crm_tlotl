import { Magnet, TrendingUp, Megaphone, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export function KPICards() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {/* 1. Tổng Lead mới & Tỷ lệ chuyển đổi */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Tổng Lead Mới (Tháng)</CardTitle>
          <Magnet className="h-4 w-4 text-blue-600 dark:text-blue-400" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">1,245</div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            <span className="text-emerald-500 dark:text-emerald-400 font-medium">+15%</span> so với tháng trước
          </p>
          <div className="mt-4 flex flex-col gap-1.5">
            <div className="flex justify-between text-xs text-zinc-500 dark:text-zinc-400">
              <span>Tỷ lệ chuyển đổi (Win Rate)</span>
              <span className="font-medium text-zinc-900 dark:text-zinc-100">22.4%</span>
            </div>
            <Progress value={22.4} className="h-1.5 bg-zinc-100 dark:bg-zinc-800 [&>div]:bg-blue-600 dark:[&>div]:bg-blue-500" />
          </div>
        </CardContent>
      </Card>

      {/* 2. Doanh thu dự kiến vs Thực tế */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Doanh Thu vs Dự Báo</CardTitle>
          <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">$125,000</div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Thực tế đạt <span className="font-medium text-zinc-900 dark:text-zinc-100">$105,000</span>
          </p>
          <div className="mt-4 flex flex-col gap-1.5">
            <div className="flex justify-between text-xs text-zinc-500 dark:text-zinc-400">
              <span>Tiến độ đạt Target</span>
              <span className="font-medium text-zinc-900 dark:text-zinc-100">84%</span>
            </div>
            <Progress value={84} className="h-1.5 bg-zinc-100 dark:bg-zinc-800 [&>div]:bg-emerald-500 dark:[&>div]:bg-emerald-400" />
          </div>
        </CardContent>
      </Card>

      {/* 3. Chi phí Marketing & ROI */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Chi Phí Marketing & ROI</CardTitle>
          <Megaphone className="h-4 w-4 text-violet-600 dark:text-violet-400" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">$12,400</div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            ROI Trung bình <span className="font-medium text-violet-600 dark:text-violet-400">+245%</span>
          </p>
          <div className="mt-4 flex flex-col gap-1.5">
            <div className="flex justify-between text-xs text-zinc-500 dark:text-zinc-400">
              <span>Ngân sách còn lại</span>
              <span className="font-medium text-zinc-900 dark:text-zinc-100">38%</span>
            </div>
            <Progress value={62} className="h-1.5 bg-zinc-100 dark:bg-zinc-800 [&>div]:bg-violet-500 dark:[&>div]:bg-violet-400" />
          </div>
        </CardContent>
      </Card>

      {/* 4. Tổng Ticket CSKH & Tỷ lệ giải quyết đúng hạn SLA */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Tickets & SLA</CardTitle>
          <Clock className="h-4 w-4 text-amber-600 dark:text-amber-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">142</div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            <span className="text-red-500 dark:text-red-400 font-medium">3</span> tickets quá hạn SLA
          </p>
          <div className="mt-4 flex flex-col gap-1.5">
            <div className="flex justify-between text-xs text-zinc-500 dark:text-zinc-400">
              <span>Tỷ lệ đáp ứng SLA</span>
              <span className="font-medium text-emerald-600 dark:text-emerald-400">97.8%</span>
            </div>
            <Progress value={97.8} className="h-1.5 bg-zinc-100 dark:bg-zinc-800 [&>div]:bg-amber-500 dark:[&>div]:bg-amber-400" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
