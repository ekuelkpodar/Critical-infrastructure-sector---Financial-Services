import { Badge } from "@atlas/ui";
import { ContentDetailPage, detailMetadata } from "@/components/content";
import { SegmentStats } from "@/components/SegmentStats";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P) { return detailMetadata("segments", (await params).slug); }
const ORDER = ["what_it_is", "why_it_matters", "major_functions", "value_chain", "key_institution_types", "trends", "risks_and_resilience"];

export default async function Segment({ params }: P) {
  const { slug } = await params;
  return <ContentDetailPage table="segments" slug={slug} moduleHref={`/segments/${slug}`} order={ORDER}
    before={(d) => <>{d.component_number && <p className="mb-2"><Badge tone="accent">Sector component {d.component_number} of 9</Badge></p>}<SegmentStats codes={d.naics ?? []} /></>} />;
}
