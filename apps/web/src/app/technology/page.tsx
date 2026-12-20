import Link from "next/link";
import type { Metadata } from "next";
import type { ContentListItem } from "@atlas/types";
import { Callout, Card } from "@atlas/ui";
import { Library } from "@/components/Library";

export const metadata: Metadata = { title: "Financial Technology", description: "How core banking, payment, market and enterprise systems fit together in financial services - an educational overview." };

const LAYERS: [string, string, string][] = [
  ["enterprise_it", "Enterprise and channel systems", "Core banking, digital channels, data platforms and corporate IT. Priorities are integrity and confidentiality of customer and financial records."],
  ["payments", "Payment systems", "Systems that authorise, clear and settle payments between institutions. Priorities are integrity, availability and finality."],
  ["markets", "Market systems", "Trading, clearing, settlement and custody systems that connect institutions to exchanges and market utilities."],
  ["cross", "Cross-cutting platforms", "Identity, security monitoring, cloud and shared infrastructure that every layer relies on."],
];
const COMPARE: [string, string, string][] = [
  ["Main purpose", "Run the institution and serve customers", "Move value between institutions"],
  ["Top priority", "Integrity and confidentiality of records", "Integrity, availability and settlement finality"],
  ["Failure tolerance", "Hours of disruption are serious", "Recovery expectations are measured in hours for critical systems"],
  ["Who is affected", "The institution and its customers", "Many institutions at once, through interdependence"],
  ["Change management", "Frequent releases with testing", "Tightly scheduled changes coordinated with operators and participants"],
];

export default function Page() {
  return <Library href="/technology" table="technologies" title="Financial Technology" noun="technologies" filter={(i) => i.category !== "Emerging technologies"}
    description="How core banking, payment, market and cross-cutting systems fit together in modern financial institutions and market infrastructure."
    facets={[{ key: "category", label: "Category" }, { key: "layer", label: "Layer", values: LAYERS.map(([value, label]) => ({ value, label })) }]}
    notice={<Callout title="A teaching model, not a blueprint">Everything here is generic. The Atlas does not hold architectures, network diagrams, configurations, vendors or connectivity information for any real institution.</Callout>}
    before={(items: ContentListItem[]) => (
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <Card>
          <h2 className="text-base font-semibold">How the layers fit together</h2>
          <p className="mt-1 text-sm text-muted">A simplified reference model. Real institutions vary; the point is the separation of roles.</p>
          <ol className="mt-3 space-y-2">
            {LAYERS.map(([key, label, what], n) => (
              <li key={key} className="rounded-lg border border-line p-3" style={{ borderLeft: `4px solid var(--series-${[1, 3, 4, 7][n]})` }}>
                <h3 className="text-sm font-semibold">{label}</h3>
                <p className="text-sm text-muted">{what}</p>
                <ul className="mt-2 flex flex-wrap gap-1.5">{items.filter((i) => (i as any).layer === key).map((i) => <li key={i.slug}><Link href={i.route} className="rounded-full border border-line bg-surface-2 px-2.5 py-0.5 text-xs font-medium hover:border-accent">{i.name.replace(/\s*\(.+\)$/, "")}</Link></li>)}</ul>
              </li>
            ))}
          </ol>
        </Card>
        <Card>
          <h2 className="text-base font-semibold">Institution systems and payment systems differ</h2>
          <p className="mt-1 text-sm text-muted">A failure inside one institution is serious; a failure in a shared payment or settlement system can affect the whole sector. The differences below explain why resilience expectations differ.</p>
          <div className="mt-3 overflow-x-auto"><table className="w-full border-collapse text-sm">
            <caption className="sr-only">Comparison of institution systems and payment systems</caption>
            <thead><tr className="text-left text-xs text-muted"><th scope="col" className="py-1.5 pr-3 font-semibold"> </th><th scope="col" className="py-1.5 pr-3 font-semibold">Institution systems</th><th scope="col" className="py-1.5 font-semibold">Payment and settlement systems</th></tr></thead>
            <tbody>{COMPARE.map(([k, a, b]) => <tr key={k} className="border-t border-line align-top"><th scope="row" className="py-2 pr-3 text-left font-medium">{k}</th><td className="py-2 pr-3 text-muted">{a}</td><td className="py-2 text-muted">{b}</td></tr>)}</tbody>
          </table></div>
          <p className="mt-3 text-sm">Go deeper: <Link className="link" href="/regulations/ffiec-it-handbook">FFIEC IT Examination Handbook</Link> · <Link className="link" href="/regulations/pfmi">PFMI</Link> · <Link className="link" href="/academy">courses</Link> · <Link className="link" href="/cyber-defense">defensive controls</Link></p>
        </Card>
      </div>
    )} />;
}
