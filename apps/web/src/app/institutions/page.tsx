import type { Metadata } from "next";
import { Badge, Callout } from "@atlas/ui";
import { ContentBrowser } from "@/components/ContentBrowser";
import { getList } from "@/components/content";
import { PageHeader, crumbsFor } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Institution Types", description: "Educational profiles of the kinds of institutions in the financial services sector: what each does, how it is regulated, its critical functions, systems and resilience practices." };

export default async function Page() {
  const list = await getList("institution_types");
  return (
    <div>
      <PageHeader title="Institution Types" crumbs={crumbsFor("/institutions")} badges={<Badge>{list.count} institution types</Badge>}
        description="Banks, credit unions, insurers, broker-dealers, asset managers, exchanges, clearing houses, payment processors and more: what each type does, who regulates it, which functions are critical and how it stays resilient." />
      <div className="mb-4"><Callout title="Generic types, not real institutions">Every profile describes a category of institution. The Atlas does not list, map or assess individual institutions, their branches, data centres, systems or security.</Callout></div>
      <ContentBrowser items={list.items} noun="institution types" />
    </div>
  );
}
