import { AlertCircle, Clock, MoreHorizontal, ArrowRight } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const topDeals = [
  { id: "DL-1042", name: "Enterprise License Upgrade", company: "TechCorp Inc.", value: "$45,000", prob: "80%", owner: "Alice S.", avatar: "A" },
  { id: "DL-1055", name: "Q3 Marketing Campaign", company: "Global Media", value: "$32,500", prob: "90%", owner: "Bob M.", avatar: "B" },
  { id: "DL-1089", name: "SaaS Platform Setup", company: "Startup Hub", value: "$18,000", prob: "75%", owner: "Charlie D.", avatar: "C" },
  { id: "DL-1092", name: "Data Migration Service", company: "FinTech Solutions", value: "$25,000", prob: "60%", owner: "Alice S.", avatar: "A" },
];

const alerts = [
  { id: 1, type: "deal", title: "Deal lãng quên: ERP Integration", desc: "Không có tương tác nào trong 14 ngày qua.", badge: "Nguy hiểm", color: "destructive", icon: AlertCircle },
  { id: 2, type: "sla", title: "Vi phạm SLA: Khách VIP khiếu nại", desc: "Đã quá 45 phút chưa có phản hồi.", badge: "Quá hạn", color: "destructive", icon: Clock },
  { id: 3, type: "deal", title: "Deal cần chú ý: Cung cấp thiết bị", desc: "Đang kẹt ở vòng báo giá quá lâu.", badge: "Cảnh báo", color: "amber", icon: AlertCircle },
];

export function ActionableWidgets() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Top Deals Table */}
      <Card className="lg:col-span-2">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle className="text-base">Top Deal Đang Đàm Phán</CardTitle>
            <CardDescription>Các cơ hội giá trị cao sắp chốt</CardDescription>
          </div>
          <Button variant="ghost" size="sm" className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300">
            Xem tất cả <ArrowRight className="ml-1 h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-zinc-100 dark:border-zinc-800">
                <TableHead className="font-semibold text-zinc-500 dark:text-zinc-400">Tên Deal & Khách hàng</TableHead>
                <TableHead className="font-semibold text-zinc-500 dark:text-zinc-400 text-right">Giá trị</TableHead>
                <TableHead className="font-semibold text-zinc-500 dark:text-zinc-400 text-center">Xác suất</TableHead>
                <TableHead className="font-semibold text-zinc-500 dark:text-zinc-400">Phụ trách</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {topDeals.map((deal) => (
                <TableRow key={deal.id} className="border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900/50">
                  <TableCell>
                    <div className="font-medium text-zinc-900 dark:text-zinc-100">{deal.name}</div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400">{deal.company}</div>
                  </TableCell>
                  <TableCell className="text-right font-medium text-emerald-600 dark:text-emerald-400">
                    {deal.value}
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800">
                      {deal.prob}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar className="h-6 w-6">
                        <AvatarFallback className="text-[10px] bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400">{deal.avatar}</AvatarFallback>
                      </Avatar>
                      <span className="text-sm text-zinc-600 dark:text-zinc-300">{deal.owner}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Warning/Alert List */}
      <Card className="lg:col-span-1 border-red-100 dark:border-red-900/30 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-base text-red-700 dark:text-red-400 flex items-center gap-2">
            <AlertCircle className="h-5 w-5" /> Cần Xử Lý Ngay
          </CardTitle>
          <CardDescription>Cảnh báo Deal lãng quên & Vi phạm SLA</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-3 mt-2">
            {alerts.map((alert) => (
              <div key={alert.id} className="group relative rounded-lg border border-zinc-200 dark:border-zinc-800 p-3 hover:border-red-300 dark:hover:border-red-800 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors cursor-pointer">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-3">
                    <div className={`mt-0.5 p-1.5 rounded-md ${alert.color === 'destructive' ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' : 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400'}`}>
                      <alert.icon className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-red-900 dark:group-hover:text-red-300">{alert.title}</h4>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 group-hover:text-red-700/80 dark:group-hover:text-red-400/80">{alert.desc}</p>
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex justify-end">
                  <Button variant="outline" size="sm" className={`h-7 text-xs ${alert.color === 'destructive' ? 'border-red-200 text-red-600 hover:bg-red-100 dark:border-red-800/50 dark:text-red-400 dark:hover:bg-red-900/30' : 'border-amber-200 text-amber-600 hover:bg-amber-100 dark:border-amber-800/50 dark:text-amber-400 dark:hover:bg-amber-900/30'}`}>
                    Xử lý
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
