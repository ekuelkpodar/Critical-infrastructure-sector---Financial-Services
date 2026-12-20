import type { Metadata } from "next";
import { Callout } from "@atlas/ui";
import { Library } from "@/components/Library";

export const metadata: Metadata = { title: "Emerging Technologies", description: "Technologies reshaping financial services: AI and machine learning, instant payments, tokenization, stablecoins, central bank digital currency research, post-quantum cryptography and more." };
export default function Page() {
  return <Library href="/emerging-tech" table="technologies" title="Emerging Technologies" noun="technologies" filter={(i) => i.category === "Emerging technologies"} facets={[]}
    description="Where financial services is heading: what each emerging technology could change, the risks it brings and what still has to be proven."
    notice={<Callout title="Maturity varies">These technologies are at different stages, from commercial to experimental. Profiles describe potential and open questions and are not forecasts or investment advice.</Callout>} />;
}
