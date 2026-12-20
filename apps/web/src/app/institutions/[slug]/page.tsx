import { Callout } from "@atlas/ui";
import { ContentDetailPage, detailMetadata } from "@/components/content";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P) { return detailMetadata("institution_types", (await params).slug); }
export default async function Page({ params }: P) {
  const { slug } = await params;
  return <ContentDetailPage table="institution_types" slug={slug} moduleHref="/institutions"
    order={["purpose", "economic_role", "core_services", "primary_regulators", "critical_functions", "key_systems", "workforce_roles", "risk_considerations", "resilience_practices", "cybersecurity_requirements"]} skip={["regulations"]}
    notice={<Callout title="A generic institution type">This profile is a teaching model. It does not describe any real institution, and any example is illustrative.</Callout>} />;
}
