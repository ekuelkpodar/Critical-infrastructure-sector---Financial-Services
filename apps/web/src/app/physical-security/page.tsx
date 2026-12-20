import type { Metadata } from "next";
import { Callout } from "@atlas/ui";
import { Library } from "@/components/Library";

export const metadata: Metadata = { title: "Physical Security", description: "Protective security principles for financial organisations: governance, people, premises, cash and valuables handling, insider risk and coordination with authorities." };
export default function Page() {
  return <Library href="/physical-security" table="guidance_topics" qs="?module=physical-security" title="Physical Security" noun="topics" description="Protective security principles for financial organisations: governance, people, premises, cash and valuables handling, insider risk and coordination with authorities."
    notice={<Callout title="General principles">Good-practice principles for organisations to adapt with qualified security professionals. The Atlas does not describe the security or location of any real branch, data centre or vault and contains nothing about bypassing protective measures.</Callout>} />;
}
