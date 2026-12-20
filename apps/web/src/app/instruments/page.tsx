import type { Metadata } from "next";
import { Badge, Callout } from "@atlas/ui";
import { ContentBrowser } from "@/components/ContentBrowser";
import { getList } from "@/components/content";
import { PageHeader, crumbsFor } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Financial Instrument Encyclopedia", description: "Educational profiles of financial instrument types: what they are, how they work, who uses them, their risks and how they are cleared, settled and regulated." };

export default async function Instruments({ searchParams }: { searchParams: Promise<{ class?: string }> }) {
  const [sp, list, classes] = await Promise.all([searchParams, getList("financial_instruments"), getList("instrument_classes")]);
  return (
    <div>
      <PageHeader title="Financial Instrument Encyclopedia" crumbs={crumbsFor("/instruments")} badges={<><Badge>{list.count} instrument types</Badge><Badge>{classes.count} classes</Badge></>}
        description="Deposits, loans, securities, derivatives, insurance contracts and payment instruments: what each is, how it works, who uses it, what can go wrong and who oversees it. Search by name or synonym." />
      <div className="mb-4"><Callout title="Educational scope">Profiles describe instrument types, not specific products or issuers. Nothing here is investment, legal or tax advice, and no prices, holdings or market sizes are shown.</Callout></div>
      <ContentBrowser items={list.items} noun="instruments" initial={sp.class ? { classes: sp.class } : {}}
        facets={[{ key: "classes", label: "Class", values: classes.items.map((f) => ({ value: f.slug, label: f.name })) }]}
        metaKeys={[{ key: "cfi_category", label: "CFI", tone: "neutral" }]} />
    </div>
  );
}
