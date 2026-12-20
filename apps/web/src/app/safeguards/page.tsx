import type { Metadata } from "next";
import { Callout } from "@atlas/ui";
import { Library } from "@/components/Library";
import { LiquidityBowTie, LinesOfDefence, OverlappingSafeguards, SafetyNetLayers } from "@/components/StabilityDiagrams";

export const metadata: Metadata = { title: "Prudential Safeguards", description: "How the financial system is protected from failure: capital and liquidity requirements, stress testing, deposit insurance, resolution planning, the lender of last resort and risk governance." };
export default function Page() {
  return <Library href="/safeguards" table="prudential_safeguards" title="Prudential Safeguards" noun="safeguards"
    description="Prudential safeguards make it less likely that a financial institution fails, and limit the damage to depositors, markets and the economy when one does. Start with four ideas, then explore each safeguard."
    notice={<Callout title="Explanatory, not supervisory">This module summarises how safeguards work in general. It does not reproduce rules, assess any institution or give compliance advice; follow the linked official sources for requirements.</Callout>}
    before={() => <section aria-label="Core concepts" className="grid gap-5 lg:grid-cols-2"><OverlappingSafeguards /><LiquidityBowTie /><SafetyNetLayers /><LinesOfDefence /></section>} />;
}
