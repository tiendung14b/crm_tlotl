"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Plus, Upload, Filter, Building2, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

const mockB2B = [
  {
    id: "mike-banner",
    name: "TechCorp Solutions",
    logo: "TC",
    industry: "Công nghệ Phần mềm",
    location: "Hà Nội, VN",
    contactsCount: 3,
    mainContact: { name: "Alice S.", avatar: "https://i.pravatar.cc/150?u=a" },
    totalValue: 120000000,
    lastInteraction: "2 ngày trước",
    owner: "Bob M.",
  },
  {
    id: "c-002",
    name: "Global Logistics",
    logo: "GL",
    industry: "Vận tải",
    location: "Hồ Chí Minh, VN",
    contactsCount: 1,
    mainContact: { name: "John D.", avatar: "https://i.pravatar.cc/150?u=j" },
    totalValue: 45000000,
    lastInteraction: "Hôm qua",
    owner: "Alice S.",
  },
];

const mockB2C = [
  {
    id: "p-001",
    name: "Nguyễn Văn A",
    logo: "A",
    industry: "Cá nhân",
    location: "Đà Nẵng, VN",
    contactsCount: 0,
    mainContact: null,
    totalValue: 5000000,
    lastInteraction: "Hôm nay",
    owner: "Charlie D.",
  },
];

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value);
};

export function CustomerList() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("b2b");

  const data = activeTab === "b2b" ? mockB2B : mockB2C;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight dark:text-zinc-50">Quản lý Khách hàng</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Danh sách doanh nghiệp và cá nhân.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="hidden sm:flex dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800">
            <Upload className="mr-2 h-4 w-4" />
            Import
          </Button>
          <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white">
            <Plus className="mr-2 h-4 w-4" />
            Thêm Khách hàng
          </Button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <Tabs defaultValue="b2b" onValueChange={setActiveTab} className="w-[400px]">
          <TabsList className="bg-zinc-100 dark:bg-zinc-900 h-9">
            <TabsTrigger value="b2b" className="text-xs px-4">Doanh nghiệp (B2B)</TabsTrigger>
            <TabsTrigger value="b2c" className="text-xs px-4">Cá nhân (B2C)</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 w-full sm:w-[250px]">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-400" />
            <Input
              placeholder="Tìm theo tên, SĐT, Mã..."
              className="pl-9 bg-white dark:bg-zinc-950 dark:border-zinc-800 h-9 text-sm"
            />
          </div>
          <Button variant="outline" size="icon" className="h-9 w-9 shrink-0 dark:border-zinc-800 dark:bg-zinc-950">
            <Filter className="h-4 w-4 text-zinc-500" />
          </Button>
        </div>
      </div>

      <div className="border dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-950 shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-zinc-50/50 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50/50 dark:hover:bg-zinc-900/50">
              <TableHead className="font-semibold text-zinc-600 dark:text-zinc-300">Khách hàng</TableHead>
              <TableHead className="font-semibold text-zinc-600 dark:text-zinc-300">Phân loại</TableHead>
              {activeTab === "b2b" && <TableHead className="font-semibold text-zinc-600 dark:text-zinc-300">Liên hệ</TableHead>}
              <TableHead className="font-semibold text-zinc-600 dark:text-zinc-300 text-right">Tổng giá trị</TableHead>
              <TableHead className="font-semibold text-zinc-600 dark:text-zinc-300">Tương tác gần nhất</TableHead>
              <TableHead className="font-semibold text-zinc-600 dark:text-zinc-300">Phụ trách</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((item) => (
              <TableRow 
                key={item.id} 
                className="border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900/50 cursor-pointer transition-colors"
                onClick={() => router.push(`/sales/customers/${item.id}`)}
              >
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className={`h-10 w-10 border ${activeTab === 'b2b' ? 'rounded-md' : 'rounded-full'} dark:border-zinc-800`}>
                      <AvatarFallback className={`${activeTab === 'b2b' ? 'rounded-md bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 font-semibold' : 'bg-zinc-100 text-zinc-600'}`}>
                        {item.logo}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-semibold text-zinc-900 dark:text-zinc-100">{item.name}</div>
                      <div className="text-xs text-zinc-500 flex items-center gap-1 mt-0.5">
                        {activeTab === "b2b" ? <Building2 className="h-3 w-3" /> : <User className="h-3 w-3" />}
                        Mã: {item.id}
                      </div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="bg-zinc-50 dark:bg-zinc-900/50 font-normal text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 mb-1">
                    {item.industry}
                  </Badge>
                  <div className="text-xs text-zinc-500 dark:text-zinc-500 mt-1">{item.location}</div>
                </TableCell>
                
                {activeTab === "b2b" && (
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar className="h-7 w-7 border-2 border-white dark:border-zinc-950">
                        <AvatarImage src={item.mainContact?.avatar} />
                        <AvatarFallback className="text-[10px]">{item.mainContact?.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="text-xs">
                        <div className="font-medium dark:text-zinc-200">{item.mainContact?.name}</div>
                        {item.contactsCount > 1 && (
                          <div className="text-zinc-400">+{item.contactsCount - 1} contacts</div>
                        )}
                      </div>
                    </div>
                  </TableCell>
                )}
                
                <TableCell className="text-right font-semibold text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(item.totalValue)}
                </TableCell>
                <TableCell className="text-sm text-zinc-600 dark:text-zinc-400">
                  {item.lastInteraction}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Avatar className="h-6 w-6">
                      <AvatarFallback className="text-[10px] bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400">
                        {item.owner.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm text-zinc-600 dark:text-zinc-300">{item.owner}</span>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
