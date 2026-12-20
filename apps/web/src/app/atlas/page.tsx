import type { Metadata } from "next";
import { Suspense } from "react";
import { Badge, Loading } from "@atlas/ui";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { AtlasExplorer } from "./AtlasExplorer";

export const metadata: Metadata = { title: "Geographic Atlas", description: "State-level maps of FDIC-insured institutions, their assets and deposits, and finance and insurance establishments, employment and payroll, with suppression respected." };

export default function Page() {
  return (
    <div>
      <PageHeader title="Geographic Atlas" crumbs={crumbsFor("/atlas")} badges={<><Badge tone="accent">State level only</Badge><Badge>Aggregated public statistics</Badge></>}
        description="Where banking and financial activity is concentrated, by state. The Atlas maps aggregated statistics only: there are no branch, ATM, data-centre or vault locations and no information about any institution’s systems or security on this map." />
      <Suspense fallback={<Loading label="Loading map" />}><AtlasExplorer /></Suspense>
    </div>
  );
}
