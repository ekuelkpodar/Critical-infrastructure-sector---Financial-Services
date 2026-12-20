import { ContentDetailPage, detailMetadata } from "@/components/content";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P) { return detailMetadata("prudential_safeguards", (await params).slug); }
export default async function Page({ params }: P) {
  const { slug } = await params;
  return <ContentDetailPage table="prudential_safeguards" slug={slug} moduleHref="/safeguards" order={["what_it_is", "why_it_matters", "key_elements", "common_pitfalls", "related_requirements"]} />;
}
