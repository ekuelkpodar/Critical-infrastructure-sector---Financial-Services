import type { Metadata } from "next";
import { Badge, Callout } from "@atlas/ui";
import { ContentBrowser } from "@/components/ContentBrowser";
import { getList } from "@/components/content";
import { PageHeader, crumbsFor } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Corporate Ecosystem", description: "A directory of companies, agencies, associations, standards bodies and research institutions in the financial services sector, built from public information." };

export default async function Page() {
  const list = await getList("organizations");
  return (
    <div>
      <PageHeader title="Corporate Ecosystem" crumbs={crumbsFor("/organizations")} badges={<Badge>{list.count} organizations</Badge>}
        description="Who shapes and supports the sector: regulators and government agencies, financial market utilities, exchanges, payment networks, housing finance entities, information-sharing bodies and international standard setters." />
      <div className="mb-4"><Callout title="Public information only">Profiles summarize what organizations publish about themselves and link to official sites. The Atlas does not assess, rank or infer any organization’s security posture or financial condition, and does not assert relationships or exposures between named institutions.</Callout></div>
      <ContentBrowser items={list.items} noun="organizations" metaKeys={[{ key: "hq_country", tone: "neutral" }]} />
    </div>
  );
}
