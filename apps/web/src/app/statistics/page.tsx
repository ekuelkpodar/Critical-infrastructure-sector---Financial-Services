import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Badge, Callout, Loading } from "@atlas/ui";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { StatExplorer } from "@/components/StatExplorer";

export const metadata: Metadata = { title: "Banking and Payment Statistics", description: "National and state statistics on FDIC-insured institutions, their assets, deposits and employees, bank failures, and Federal Reserve payment services, each as dated observations." };

export default function Page() {
  return (
    <div>
      <PageHeader title="Banking and Payment Statistics" crumbs={crumbsFor("/statistics")} badges={<Badge tone="accent">Public statistics</Badge>}
        description="Year-end counts, assets, deposits and employees of FDIC-insured institutions by state since 2000, bank failures by year since 1934, and volumes and values processed by the Federal Reserve’s FedACH and check services." />
      <div className="mb-5"><Callout title="What is and is not here">Loaded: FDIC BankFind summary of deposits-insured institutions (state level, aggregated), FDIC failed-bank list aggregated to years, and Federal Reserve FedACH and check service annual statistics. Not loaded: credit unions (NCUA), Fedwire, private-sector ACH and card networks, and insurers. State totals are aggregates of institutions headquartered in the state, not a map of branches. See <Link className="link" href="/data">Data and methodology</Link>.</Callout></div>
      <Suspense fallback={<Loading />}><StatExplorer domains={["banking", "payments"]} defaultMetric="insured-institutions" /></Suspense>
    </div>
  );
}
