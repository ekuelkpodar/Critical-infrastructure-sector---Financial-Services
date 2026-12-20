import Link from "next/link";
import type { Metadata } from "next";
import type { Kpi, Observation } from "@atlas/types";
import { Badge, Callout, Card, CardTitle, NotAvailableCard, SourceList, StatCard, formatValue } from "@atlas/ui";
import { BarChart, LineChart, TreemapChart } from "@/components/charts";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { Tour } from "@/components/Tour";
import { api } from "@/lib/api";
import { getObs, sourceLine, toSeries } from "@/lib/series";

export const metadata: Metadata = { title: "National Overview", description: "Executive dashboard for the U.S. financial services sector: insured institutions, assets, deposits, failures, payments, employment and Treasury debt, each with its source." };

const GROUPS = ["Banking", "Payments", "Stability", "Economy", "Treasury market"];
const SHORT: Record<string, string> = { "naics:52": "All finance and insurance", "naics:521": "Central bank", "naics:522": "Credit intermediation", "naics:523": "Securities and investments", "naics:524": "Insurance" };

export default async function Overview() {
  const [o, ind, banking, fail, fedach, rates] = await Promise.all([
    api<{ sector: any; kpis: Kpi[]; comparison: Observation[]; not_available: { label: string; reason: string }[]; coverage: any; datasets: any[] }>("/overview"),
    api<{ industries: any[]; establishments_period: string; establishments_provenance: any }>("/industries"),
    getObs("metric=insured-institutions&region=US&dataset=fdic-state-banking&limit=5000"),
    getObs("metric=bank-failures&region=US&dataset=fdic-bank-failures&limit=500"),
    getObs("metric=payment-volume&region=US&dataset=frb-payment-services&limit=500"),
    getObs("metric=avg-interest-rate-treasury&entity=treasury:total-marketable&region=US&limit=5000"),
  ]);
  const groups = ind.industries.filter((i) => i.level === 3 && i.establishments != null);
  const failYears = fail.rows.map((r) => r.period);
  const instSeries = toSeries(banking.rows, "entity_key", { "fdic:commercial-banks": "Commercial banks", "fdic:savings-institutions": "Savings institutions" }, ["fdic:commercial-banks", "fdic:savings-institutions"]);

  return (
    <div className="space-y-6">
      <PageHeader title="National Overview" crumbs={crumbsFor("/overview")}
        description={<>The U.S. financial services sector at a glance. Every figure is a dated observation from a named public source; open <em>Definition and source</em> on any card to see how it was measured and what it does not cover.</>}
        badges={<><Badge tone="accent">Public statistics</Badge><Badge>{o.coverage.observations.toLocaleString()} observations · {o.coverage.first_year}–{o.coverage.last_year}</Badge><Badge>{o.coverage.datasets_loaded} of {o.coverage.datasets_registered} registered datasets loaded</Badge></>} />
      <Tour />

      <Card id="tour-sector">
        <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
          <div>
            <h2 className="text-base font-semibold">What is the Financial Services Sector?</h2>
            <p className="mt-1 max-w-[80ch] text-[0.95rem]">{o.sector.description}</p>
            <p className="mt-2 text-sm text-muted">Sector Risk Management Agency: {o.sector.srma}</p>
          </div>
          <dl className="grid grid-cols-3 gap-4 self-start text-center lg:w-80">
            {[[o.coverage.components, "sector components"], [o.coverage.instruments_profiled, "instruments profiled"], [16, "infrastructure sectors"]].map(([v, l]) => (
              <div key={l as string} className="rounded-md bg-surface-2 px-2 py-3"><dd className="num text-xl font-semibold">{v}</dd><dt className="text-xs text-muted">{l}</dt></div>
            ))}
          </dl>
        </div>
      </Card>

      {GROUPS.map((g) => {
        const ks = o.kpis.filter((k) => k.group === g);
        if (!ks.length) return null;
        return (
          <section key={g} aria-labelledby={`g-${g}`} id={g === "Banking" ? "tour-kpis" : undefined}>
            <h2 id={`g-${g}`} className="mb-2 text-lg font-semibold">{g}</h2>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{ks.map((k) => <StatCard key={k.id} kpi={k} />)}</div>
          </section>
        );
      })}

      <Callout tone="caution" title="Different programs, different counts">
        FDIC counts insured institutions (legal entities); County Business Patterns counts establishments (physical locations with paid employees) across all of finance and insurance; BLS estimates monthly employment from a payroll survey. Their figures measure different things and are never combined into one series.
      </Callout>

      <div className="grid gap-5 xl:grid-cols-2" id="tour-charts">
        <Card>
          <CardTitle sub="Number of FDIC-insured institutions at year end, by charter type" action={<Link className="link text-sm" href="/statistics">Banking statistics</Link>}>Fewer, larger banks</CardTitle>
          <LineChart title="FDIC-insured institutions by charter type" description="Year-end count of insured commercial banks and savings institutions." unit="institutions" zeroBased series={instSeries} source={sourceLine(banking.provenance["fdic-state-banking"])} />
        </Card>
        <Card>
          <CardTitle sub="Failures and assistance transactions per year (FDIC). The current year is partial." action={<Link className="link text-sm" href="/stability">Financial stability</Link>}>Bank failures by year</CardTitle>
          <BarChart title="FDIC-insured bank failures by year" unit="failures" categories={failYears} series={[{ name: "Failures", data: fail.rows.map((r) => r.value) }]} source={sourceLine(fail.provenance["fdic-bank-failures"])} />
        </Card>
        <Card>
          <CardTitle sub={`Establishments with paid employees by NAICS subsector, ${ind.establishments_period}. Select a tile to open the industry.`}>Where the establishments are</CardTitle>
          <TreemapChart title={`Finance and insurance establishments by subsector, ${ind.establishments_period}`} unit="establishments" height={300}
            data={groups.map((i, n) => ({ name: SHORT[`naics:${i.code}`] ?? i.title, value: i.establishments, slot: n, href: `/industries/${i.code}` }))} source={sourceLine(ind.establishments_provenance)} />
        </Card>
        <Card>
          <CardTitle sub="Items processed by the Federal Reserve Banks’ FedACH and check services, per year" action={<Link className="link text-sm" href="/financial-flows">Financial flows</Link>}>Electronic payments replaced checks</CardTitle>
          <LineChart title="FedACH and Federal Reserve check volume" unit="items" series={toSeries(fedach.rows, "entity_key", { "frb:fedach": "FedACH", "frb:check": "Checks" }, ["frb:fedach", "frb:check"])} source={sourceLine(fedach.provenance["frb-payment-services"])} />
        </Card>
        <Card className="xl:col-span-2">
          <CardTitle sub="Average interest rate on total marketable Treasury debt, monthly (Treasury Fiscal Data)">The cost of the benchmark safe asset</CardTitle>
          <LineChart title="Average interest rate on marketable Treasury securities" unit="percent" series={toSeries(rates.rows, "entity_key", { "treasury:total-marketable": "Total marketable" })} source={sourceLine(rates.provenance["treasury-debt-rates"])} />
        </Card>
      </div>

      <section aria-labelledby="na">
        <h2 id="na" className="mb-1 text-lg font-semibold">Not yet available</h2>
        <p className="mb-3 text-sm text-muted">These indicators are part of the dashboard design but have no verified data loaded. They are shown as missing, never as zero.</p>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{o.not_available.map((n) => <NotAvailableCard key={n.label} label={n.label} reason={n.reason} />)}</div>
      </section>

      <Card>
        <CardTitle sub="Which datasets feed this dashboard" action={<Link className="link text-sm" href="/data">Data and methodology</Link>}>Data coverage</CardTitle>
        <ul className="grid grid-cols-1 gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
          {o.datasets.map((d) => (
            <li key={d.slug} className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-line/60 py-1">
              <span className="min-w-0 truncate">{d.name}</span>
              {d.loaded ? <Badge tone="positive">{formatValue(d.row_count, undefined, { compact: false })} rows · {d.retrieved_at}</Badge> : <Badge tone="caution">Not loaded</Badge>}
            </li>
          ))}
        </ul>
        <div className="mt-4"><SourceList sources={o.sector.sources} title="Sector definition sources" /></div>
      </Card>
    </div>
  );
}
