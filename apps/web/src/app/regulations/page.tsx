import Link from "next/link";
import type { Metadata } from "next";
import { Callout } from "@atlas/ui";
import { Library } from "@/components/Library";

export const metadata: Metadata = { title: "Regulatory Intelligence", description: "Laws, regulations, programs, standards and guidance relevant to the financial services sector, each with its current status, issuing authority and official source." };
const TYPES = [["law", "Law"], ["regulation", "Regulation"], ["proposed_rule", "Proposed rule"], ["supervisory_framework", "Supervisory framework"], ["program", "Program"], ["voluntary_standard", "Voluntary standard"], ["guidance", "Guidance"]];
export default function Page() {
  return <Library href="/regulations" table="regulatory_documents" title="Regulatory Intelligence" noun="documents" metaKeys={[{ key: "issuing_authority", tone: "neutral" }]}
    facets={[{ key: "doc_type", label: "Type", values: TYPES.map(([value, label]) => ({ value, label })) }, { key: "category", label: "Area" }]}
    description="The laws, regulations, programs, voluntary standards and guidance that shape banking, markets, payments, consumer protection, cybersecurity and operational resilience. Every entry records its current status and when that status was last verified."
    notice={<>
      <Callout tone="caution" title="Statuses change: check the verification date">Several items are mid-transition — for example the FFIEC Cybersecurity Assessment Tool is retired, CIRCIA reporting rules are not yet final, and the CFPB Section 1033 rule and GENIUS Act implementing rules are moving through rulemaking and litigation. Each record states its status as last verified; <Link className="link" href="/regulations/ffiec-cat">see the CAT record</Link> for an example.</Callout>
      <Callout tone="caution" title="Not legal advice">Summaries are educational. Standards are described, not reproduced. Nothing in the Atlas determines whether an organisation complies with any requirement.</Callout>
    </>} />;
}
