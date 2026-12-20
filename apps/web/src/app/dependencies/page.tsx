import type { Metadata } from "next";
import { Badge, Callout } from "@atlas/ui";
import { ContentBrowser } from "@/components/ContentBrowser";
import { getList } from "@/components/content";
import { PageHeader, crumbsFor } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Critical Dependencies", description: "What the financial services sector depends on to operate - electricity, telecommunications, cloud and data centres, time synchronisation, market data, people and more - and why each matters." };

export default async function Page() {
  const list = await getList("critical_dependencies");
  return (
    <div>
      <PageHeader title="Critical Dependencies" crumbs={crumbsFor("/dependencies")} badges={<Badge>{list.count} dependencies</Badge>}
        description="Finance runs on other infrastructure: power, telecommunications, cloud and data centres, precise time, market data, specialised service providers and skilled people. Each profile explains the dependency, which functions rely on it and how firms build resilience around it." />
      <div className="mb-4"><Callout title="Categories, not providers">Profiles describe kinds of dependency. They do not name or assess the providers, locations or connections of any real institution.</Callout></div>
      <ContentBrowser items={list.items} noun="dependencies" />
    </div>
  );
}
