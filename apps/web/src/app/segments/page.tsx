import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Callout } from "@atlas/ui";
import { getList } from "@/components/content";
import { PageHeader, crumbsFor } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Sector Components", description: "The nine components of the U.S. financial services sector used in this Atlas: depository institutions, credit unions, insurance, capital markets, investment management, payment systems, financial market utilities, consumer and commercial credit, and housing finance." };

export default async function Page() {
  const list = await getList("segments");
  return (
    <div>
      <PageHeader title="Sector Components" crumbs={crumbsFor("/segments")} badges={<Badge>{list.count} components</Badge>}
        description="The financial services sector is a system of systems. The Atlas organises it into nine components; each page explains what the component does, why it is critical, how it connects to the rest of the system and what statistics are available." />
      <div className="mb-4"><Callout title="How these nine were chosen">The Department of the Treasury, as Sector Risk Management Agency, describes the sector through depository institutions, insurance, investment and credit providers, and the financial utilities that connect them. This nine-part structure is the Atlas’s own editorial grouping of those parts so each can be explored separately; it is not an official federal taxonomy.</Callout></div>
      <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {list.items.map((s: any) => (
          <li key={s.slug}>
            <Link href={`/segments/${s.slug}`} className="group flex h-full flex-col rounded-lg border border-line bg-surface p-4 hover:border-accent">
              <span className="text-xs font-semibold uppercase tracking-wide text-accent">Component {s.component_number ?? "—"}</span>
              <span className="mt-1 font-semibold group-hover:text-accent">{s.name}</span>
              <span className="mt-1 text-sm text-muted">{s.summary}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
