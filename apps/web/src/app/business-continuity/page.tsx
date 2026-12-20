import type { Metadata } from "next";
import { Callout } from "@atlas/ui";
import { Library } from "@/components/Library";

export const metadata: Metadata = { title: "Business Continuity", description: "How financial institutions keep critical services running through disruption: impact analysis, recovery objectives, alternate operations, crisis communication, exercises and data recovery." };
export default function Page() {
  return <Library href="/business-continuity" table="guidance_topics" qs="?module=business-continuity" title="Business Continuity" noun="topics" description="How financial institutions keep critical services running through disruption: business impact analysis, recovery objectives, alternate operations, crisis communication, exercises and data recovery."
    notice={<Callout title="General principles">Educational material about continuity planning. It is not an institution-specific plan or a supervisory checklist; follow your organisation’s own plan and the official guidance linked from each topic.</Callout>} />;
}
