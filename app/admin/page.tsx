import { Suspense } from "react";
import { connection } from "next/server";
import { readPortfolioData } from "@/lib/store";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

async function DynamicAdmin() {
  await connection();
  const data = await readPortfolioData();
  return <AdminDashboard initialData={data} />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#060913] font-mono text-xs uppercase tracking-widest text-[#98a4c7]">
          Booting Admin Command Center...
        </div>
      }
    >
      <DynamicAdmin />
    </Suspense>
  );
}
