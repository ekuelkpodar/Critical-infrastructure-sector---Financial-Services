import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Callout, Card, CardTitle, DefinitionList } from "@atlas/ui";
import { PageHeader, crumbsFor } from "@/components/PageHeader";
import { api } from "@/lib/api";

export const metadata: Metadata = { title: "Platform Integrations", description: "Versioned, read-only data contracts that connect this sector Atlas to the unified 16-sector Critical Infrastructure Intelligence platform and other Applied Insight systems." };

const CONSUMERS: { key: string; name: string; what: string }[] = [
  { key: "critical-infrastructure-platform", name: "Critical Infrastructure Intelligence platform (16 sectors)", what: "Registers this Atlas as Sector 09: identity, entity and relationship vocabularies, metrics, datasets and content counts, plus the cross-sector dependency network in a namespaced form that merges with the other fifteen sectors." },
  { key: "network-dynamics-engine", name: "Network Dynamics Engine", what: "Typed, directed nodes and edges from the knowledge graph, cross-sector dependencies and the financial flow model. Edge weights are null: the Atlas publishes no flow sizes, so none are implied." },
  { key: "marketanalytics360", name: "MarketAnalytics360", what: "Tidy statistical observations with dataset, version, source, period and suppression status on every row. Missing values stay null; series from different programmes are never merged." },
  { key: "regulatory-intelligence-knowledge-graph", name: "Regulatory Intelligence Knowledge Graph", what: "Regulatory documents with issuing authority, type, dates, legal status, verification date and version history, and their links to controls, institution types, incidents and components." },
  { key: "autonomous-cyber-defense", name: "Autonomous Cyber Defense platform", what: "Threat categories and defensive controls aligned to NIST CSF 2.0 functions, with the threat-to-control mapping, evidence and verification notes. Defensive knowledge only." },
];

export default async function Page() {
  const man = await api<any>("/integrations/manifest").catch(() => null);
  return (
    <div className="space-y-5">
      <PageHeader title="Platform Integrations" crumbs={crumbsFor("/integrations")} badges={<><Badge tone="accent">Read-only</Badge><Badge>Published, public records only</Badge>{man && <Badge>Contract v{man.contract.version}</Badge>}</>}
        description="This Atlas is one of sixteen sector modules. These versioned endpoints expose its published content and statistics in stable shapes, so other Applied Insight systems can consume them without depending on its internals." />
      <Callout title="What never leaves through an integration">Unpublished, restricted or private records, private assessments, user data and audit detail are never served. Nothing describes a real institution’s systems, locations or security posture, and the finest geography is the state. These are the same rules the public site follows; see <Link className="link" href="/data#disclosure">the disclosure policy</Link>.</Callout>
      {man ? (
        <Card>
          <CardTitle sub="From the live manifest endpoint">This module</CardTitle>
          <DefinitionList items={[
            ["Sector", `${man.sector.name} — sector ${String(man.sector.number).padStart(2, "0")} of ${man.sector.of}`],
            ["Statistical footprint", `NAICS ${man.sector.classification_roots.join(", ")}`],
            ["Entity types", man.entity_types.length], ["Relationship types", man.relationship_types.length],
            ["Metrics", man.metrics.length], ["Datasets loaded", `${man.datasets.filter((d: any) => d.loaded).length} of ${man.datasets.length}`],
            ["Finest geography", man.finest_geography],
          ]} />
        </Card>
      ) : <Callout tone="caution" title="The data service is not running">Start the API to see the live manifest.</Callout>}
      <ul className="grid gap-3 lg:grid-cols-2">
        {CONSUMERS.map((c) => (
          <li key={c.key}>
            <Card as="div" className="h-full">
              <h2 className="font-semibold">{c.name}</h2>
              <p className="mt-1 text-sm text-muted">{c.what}</p>
              <ul className="mt-3 space-y-1">
                {(man?.consumers?.[c.key] ?? []).map((path: string) => (
                  <li key={path}><a className="link font-mono text-sm" href={`/api/v1${path}`} target="_blank" rel="noreferrer noopener">GET /api/v1{path}</a></li>
                ))}
              </ul>
            </Card>
          </li>
        ))}
      </ul>
      <Card>
        <CardTitle>Contract conventions</CardTitle>
        <ul className="list-disc space-y-1.5 pl-5 text-sm">
          <li>Every response carries <code>contract</code> (name, semantic version, kind), <code>sector</code> identity and <code>visibility: published-public-only</code>.</li>
          <li>Network node ids are namespaced as <code>financial-services/&lt;key&gt;</code> so graphs from different sectors can be merged without collisions.</li>
          <li>Observation rows keep their own period, dataset and dataset version; a new data release is a new version, never an overwrite.</li>
          <li>Breaking changes increment the major version. The full specification is in <code>docs/INTEGRATIONS.md</code> in the repository, and the interactive API reference is at <a className="link" href="/api/docs" target="_blank" rel="noreferrer noopener">/api/docs</a>.</li>
        </ul>
      </Card>
    </div>
  );
}
