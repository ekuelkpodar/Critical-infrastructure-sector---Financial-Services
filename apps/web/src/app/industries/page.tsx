import type { Metadata } from "next";
import { Badge, Card, CardTitle, SourceList } from "@atlas/ui";
import { BarChart } from "@/components/charts";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { IndustryTable } from "@/components/tables";
import { api } from "@/lib/api";
import { sourceLine } from "@/lib/series";

export const metadata: Metadata = { title: "Finance and Insurance Industries", description: "The NAICS 52 finance and insurance taxonomy, from the sector to six-digit industries, with establishment counts." };

export default async function Industries() {
  const d = await api<any>("/industries");
  const groups = d.industries.filter((i: any) => i.level === 4 && i.establishments != null);
  return (
    <div className="space-y-6">
      <PageHeader title="Finance and Insurance Industries" crumbs={crumbsFor("/industries")} badges={<><Badge tone="accent">NAICS 2022 · Sector 52</Badge><Badge>{d.industries.length} categories</Badge></>}
        description="Establishments primarily engaged in financial transactions — creating, liquidating or changing ownership of financial assets — or in facilitating them, including insurance. Browse the official classification from the sector down to individual industries." />
      <Card>
        <CardTitle sub={`Establishments with paid employees, ${d.establishments_period}. Select a bar to open the industry group.`}>Industry groups compared</CardTitle>
        <BarChart title={`Establishments by NAICS 52 industry group, ${d.establishments_period}`} unit="establishments" horizontal labels categories={groups.map((g: any) => `${g.code} ${g.title}`)}
          series={[{ name: "Establishments", data: groups.map((g: any) => g.establishments) }]} links={groups.map((g: any) => `/industries/${g.code}`)} source={sourceLine(d.establishments_provenance)} />
      </Card>
      <Card>
        <CardTitle sub="Sortable. A dash means the count is not in the loaded extract — it does not mean zero.">Full taxonomy</CardTitle>
        <IndustryTable rows={d.industries} period={d.establishments_period} />
      </Card>
      <Card><SourceList sources={d.sources} /></Card>
    </div>
  );
}
