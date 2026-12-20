import { ContentDetailPage, detailMetadata } from "@/components/content";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P) { return detailMetadata("critical_dependencies", (await params).slug); }
export default async function Page({ params }: P) {
  const { slug } = await params;
  return <ContentDetailPage table="critical_dependencies" slug={slug} moduleHref="/dependencies" order={["what_it_is", "role_in_financial_sector", "providing_sectors", "dependent_functions", "resilience_considerations"]} />;
}
