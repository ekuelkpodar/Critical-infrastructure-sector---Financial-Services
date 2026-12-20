import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Badge, Callout, Card, CardTitle, Loading } from "@atlas/ui";
import { BarChart, LineChart } from "@/components/charts";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { StatExplorer } from "@/components/StatExplorer";
import { getObs, sourceLine, toSeries } from "@/lib/series";

export const metadata: Metadata = { title: "Financial Stability", description: "Bank failures and the assets of failed banks by year, and the Treasury debt and interest rates that anchor the financial system, each from official sources." };

export default async function Page() {
  const [fail, assets, debt] = await Promise.all([
    getObs("metric=bank-failures&region=US&dataset=fdic-bank-failures&limit=500"),
    getObs("metric=failed-bank-assets&region=US&dataset=fdic-bank-failures&limit=500"),
    getObs("entity=treasury:federal-debt&region=US&dataset=treasury-debt-rates&limit=500"),
  ]);
  const years = fail.rows.map((r) => r.period);
  return (
    <div className="space-y-5">
      <PageHeader title="Financial Stability" crumbs={crumbsFor("/stability")} badges={<Badge tone="accent">Public statistics</Badge>}
        description="Stress shows up as failures. This page charts every FDIC-insured bank failure and assistance transaction by year, the assets involved, and the Treasury debt whose market is the system’s benchmark and collateral base." />
      <Callout title="Reading failure statistics">Counts include assistance transactions recorded by the FDIC. Failed-bank assets are totals at the time of failure in nominal dollars, not losses to the Deposit Insurance Fund, and they are not adjusted for inflation. The current year is marked partial. Learn about the safeguards that limit failures in <Link className="link" href="/safeguards">Prudential Safeguards</Link>.</Callout>
      <div className="grid gap-5 xl:grid-cols-2">
        <Card>
          <CardTitle sub="FDIC-insured institutions that failed or received assistance, by year">Bank failures since 1934</CardTitle>
          <BarChart title="FDIC-insured bank failures by year" unit="failures" categories={years} series={[{ name: "Failures", data: fail.rows.map((r) => r.value) }]} source={sourceLine(fail.provenance["fdic-bank-failures"])} />
        </Card>
        <Card>
          <CardTitle sub="Total assets of banks in the year they failed, nominal U.S. dollars">Assets of failed banks</CardTitle>
          <BarChart title="Total assets of failed FDIC-insured banks by year" unit="USD" categories={assets.rows.map((r) => r.period)} series={[{ name: "Assets at failure", slot: 3, data: assets.rows.map((r) => r.value) }]} source={sourceLine(assets.provenance["fdic-bank-failures"])} />
        </Card>
        <Card className="xl:col-span-2">
          <CardTitle sub="Total public debt outstanding and debt held by the public, at the last reporting date of each year (Treasury Debt to the Penny)">The Treasury market’s size</CardTitle>
          <LineChart title="U.S. federal debt outstanding" unit="USD" series={toSeries(debt.rows, "metric", { "public-debt-outstanding": "Total public debt outstanding", "debt-held-by-public": "Debt held by the public" })} source={sourceLine(debt.provenance["treasury-debt-rates"])} />
        </Card>
      </div>
      <section aria-labelledby="explore"><h2 id="explore" className="mb-2 text-lg font-semibold">Explore Treasury statistics</h2>
        <Suspense fallback={<Loading />}><StatExplorer domains={["public_finance"]} defaultMetric="avg-interest-rate-treasury" /></Suspense>
      </section>
    </div>
  );
}
