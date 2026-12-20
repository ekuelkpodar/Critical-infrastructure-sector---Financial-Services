import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Badge, Callout, Card, CardTitle, Loading } from "@atlas/ui";
import { BarChart, LineChart } from "@/components/charts";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { api } from "@/lib/api";
import { getObs, sourceLine, toSeries } from "@/lib/series";
import { FlowExplorer } from "./FlowExplorer";
import { PaymentJourney } from "./PaymentJourney";

export const metadata: Metadata = { title: "Financial Flows and Transactions", description: "How money, credit and risk move through the financial system: an interactive value-flow diagram, the journey of a payment on each rail, and Federal Reserve payment service statistics." };

const NAMES = { "frb:fedach": "FedACH", "frb:check": "Checks (Federal Reserve)" };

export default async function Page() {
  const [d, vol, val, avg] = await Promise.all([
    api<any>("/supply-chain"),
    getObs("metric=payment-volume&region=US&dataset=frb-payment-services&limit=500"),
    getObs("metric=payment-value&region=US&dataset=frb-payment-services&limit=500"),
    getObs("metric=average-payment-value&region=US&dataset=frb-payment-services&limit=500"),
  ]);
  const prov = vol.provenance["frb-payment-services"];
  const years = Array.from(new Set(vol.rows.map((r) => r.period))).sort();
  return (
    <div className="space-y-6">
      <PageHeader title="Financial Flows and Transactions" crumbs={crumbsFor("/financial-flows")}
        badges={<><Badge>{d.nodes.length} categories</Badge><Badge>{d.links.length} relationships</Badge><Badge tone="accent">No institution-to-institution links</Badge></>}
        description="How savings become loans and investments, how payments move between banks, and how market infrastructure clears and settles trades. Explore the system as a flow diagram, step through a payment, and see the volumes the Federal Reserve’s own services process." />

      <PaymentJourney />

      <section aria-labelledby="volumes" className="space-y-3">
        <h2 id="volumes" className="text-lg font-semibold">Payments processed by the Federal Reserve Banks</h2>
        <Callout title="Scope of these numbers">These are the Federal Reserve’s FedACH and check services only. Private-sector ACH, card networks, Fedwire, RTP and FedNow are not included, so the charts show trends in two services, not the size of U.S. payments. Years marked with a footnote in the source carry a quality flag. See <Link className="link" href="/data">Data and methodology</Link>.</Callout>
        <div className="grid gap-5 xl:grid-cols-2">
          <Card>
            <CardTitle sub="Number of items processed per year">Volume</CardTitle>
            <LineChart title="FedACH and Federal Reserve check volume" unit="items" series={toSeries(vol.rows, "entity_key", NAMES, ["frb:fedach", "frb:check"])} source={sourceLine(prov)} />
          </Card>
          <Card>
            <CardTitle sub="Value of items processed per year, nominal U.S. dollars">Value</CardTitle>
            <LineChart title="FedACH and Federal Reserve check value" unit="USD" series={toSeries(val.rows, "entity_key", NAMES, ["frb:fedach", "frb:check"])} source={sourceLine(val.provenance["frb-payment-services"])} />
          </Card>
          <Card className="xl:col-span-2">
            <CardTitle sub="Value divided by volume as published by the Federal Reserve, nominal U.S. dollars per item">Average payment size</CardTitle>
            <BarChart title="Average value per FedACH payment and per check" unit="USD" categories={years}
              series={(["frb:fedach", "frb:check"] as const).map((k, i) => ({ name: NAMES[k], slot: i, data: years.map((y) => avg.rows.find((r) => r.entity_key === k && r.period === y)?.value ?? null) }))} source={sourceLine(avg.provenance["frb-payment-services"])} />
          </Card>
        </div>
      </section>

      <section aria-labelledby="flows" className="space-y-3">
        <h2 id="flows" className="text-lg font-semibold">The financial system as a flow</h2>
        <Suspense fallback={<Loading />}><FlowExplorer data={d} /></Suspense>
      </section>
    </div>
  );
}
