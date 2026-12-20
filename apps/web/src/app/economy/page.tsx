import type { Metadata } from "next";
import { Suspense } from "react";
import { Badge, Callout, Loading } from "@atlas/ui";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { StatExplorer } from "@/components/StatExplorer";

export const metadata: Metadata = { title: "Economic Intelligence", description: "Establishments, employment, payroll and earnings in finance and insurance (NAICS 52) and its subsectors, by state and year." };

export default function Page() {
  return (
    <div>
      <PageHeader title="Economic Intelligence" crumbs={crumbsFor("/economy")} badges={<Badge tone="accent">Public statistics</Badge>} description="Establishments, employment, payroll and earnings in finance and insurance (NAICS 52) and its subsectors — credit intermediation, securities and investments, and insurance — by state and year." />
      <div className="mb-5"><Callout title="Choose the right dataset">The same indicator can come from programs that measure differently — for example employment from County Business Patterns (mid-March, annual, establishments) and from Current Employment Statistics (monthly payroll survey estimate). Pick one dataset at a time; the Atlas does not splice them. Funds, trusts and other financial vehicles (NAICS 525) are outside CBP coverage. Value added and output are not loaded.</Callout></div>
      <Suspense fallback={<Loading />}><StatExplorer domains={["economic"]} defaultMetric="establishments" /></Suspense>
    </div>
  );
}
