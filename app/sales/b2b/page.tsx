"use client";

import { Header } from "@/components/Header";
import { CustomerList } from "@/components/customers/CustomerList";

export default function B2BCustomersPage() {
  return (
    <div className="flex flex-col flex-1 min-w-0 h-full bg-zinc-50/50 dark:bg-zinc-950/50">
      <Header />

      <div className="flex-1 p-6 md:p-8 overflow-y-auto">
        <div className="max-w-[1400px] mx-auto">
          <CustomerList defaultSegment="b2b" />
        </div>
      </div>
    </div>
  );
}
