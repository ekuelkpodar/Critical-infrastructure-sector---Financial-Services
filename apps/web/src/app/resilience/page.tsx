import type { Metadata } from "next";
import { Callout } from "@atlas/ui";
import { Library } from "@/components/Library";

export const metadata: Metadata = { title: "Operational Resilience", description: "Operational resilience for financial services: important business services, impact tolerances, mapping, scenario testing, third-party concentration and sector-wide coordination." };
export default function Page() {
  return <Library href="/resilience" table="guidance_topics" qs="?module=resilience" title="Operational Resilience" noun="topics" description="Operational resilience for financial services: important business services, impact tolerances, mapping, severe-but-plausible scenario testing, third-party concentration and sector-wide coordination."
    notice={<Callout title="General principles">Concepts and prompts for planning. Try the ideas on fictional banks and payment systems in the Simulation Laboratory.</Callout>} />;
}
