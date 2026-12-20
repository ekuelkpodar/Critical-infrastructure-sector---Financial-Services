import Link from "next/link";
import { Callout, Card, DefinitionList } from "@atlas/ui";
import { ContentDetailPage, detailMetadata } from "@/components/content";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P) { return detailMetadata("financial_instruments", (await params).slug); }

const CFI: Record<string, string> = { E: "Equities", D: "Debt instruments", C: "Collective investment vehicles", R: "Entitlements (rights)", O: "Listed options", F: "Futures", S: "Swaps", H: "Non-listed and complex listed options", I: "Spots", J: "Forwards", K: "Strategies", L: "Financing", T: "Referential instruments", M: "Others (miscellaneous)" };

export default async function Instrument({ params }: P) {
  const { slug } = await params;
  return <ContentDetailPage table="financial_instruments" slug={slug} moduleHref="/instruments"
    order={["what_it_is", "how_it_works", "who_uses_it", "economic_role", "key_risks", "how_risks_are_managed", "trading_clearing_settlement", "regulatory_oversight"]}
    skip={["segments", "industries"]}
    notice={<Callout title="Not advice">This profile explains an instrument type for learning. It is not investment, legal or tax advice and does not describe any specific product.</Callout>}
    aside={(d) => (
      <>
        <Card>
          <h2 className="mb-2 text-base font-semibold">Classification</h2>
          <DefinitionList items={[
            ["Common name", d.name], ["Also called", (d.synonyms ?? []).join(", ") || null],
            ["ISO 10962 (CFI) category", d.cfi_category ? `${d.cfi_category} — ${CFI[d.cfi_category] ?? "see ISO 10962"}` : "Not a CFI-classified security"],
          ]} />
        </Card>
        <Card>
          <h2 className="mb-2 text-base font-semibold">Classes, components and industries</h2>
          <ul className="flex flex-wrap gap-1.5">
            {(d.class_names ?? []).map((f: any) => <li key={f.slug}><Link href={`/instruments?class=${f.slug}`} className="rounded-full border border-line px-2.5 py-0.5 text-sm hover:border-accent">{f.name}</Link></li>)}
            {(d.details.segments ?? []).map((s: string) => <li key={s}><Link href={`/segments/${s}`} className="rounded-full border border-line px-2.5 py-0.5 text-sm hover:border-accent">{s.replace(/-/g, " ")}</Link></li>)}
            {(d.details.industries ?? []).map((c: string) => <li key={c}><Link href={`/industries/${c}`} className="rounded-full border border-line px-2.5 py-0.5 font-mono text-sm hover:border-accent">NAICS {c}</Link></li>)}
          </ul>
        </Card>
      </>
    )} />;
}
