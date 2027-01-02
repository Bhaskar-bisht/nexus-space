import { Suspense } from "react";
import { connection } from "next/server";
import { readPortfolioData } from "@/lib/store";
import { PortfolioHome } from "@/components/portfolio/PortfolioHome";

async function DynamicPortfolio() {
  await connection();
  const data = await readPortfolioData();
  return <PortfolioHome initialData={data} />;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#060913] font-mono text-xs uppercase tracking-[0.3em] text-[#98a4c7]">
          Entering NEXUS.SPACE...
        </div>
      }
    >
      <DynamicPortfolio />
    </Suspense>
  );
}
