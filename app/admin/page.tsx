import { Suspense } from "react";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { ADMIN_SESSION_COOKIE, verifySessionToken } from "@/lib/auth/crypto";
import { getOrSeedAdminUser } from "@/lib/db/admin-user-repository";
import { readPortfolioData } from "@/lib/store";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminLogin } from "@/components/admin/AdminLogin";

async function DynamicAdmin() {
  await connection();
  const data = await readPortfolioData();

  // Ensure initial admin user is seeded in MongoDB / local store
  await getOrSeedAdminUser();

  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  const session = verifySessionToken(token);

  if (!session) {
    return <AdminLogin brandName={data.settings.brandName} />;
  }

  return <AdminDashboard initialData={data} adminEmail={session.email} />;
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
