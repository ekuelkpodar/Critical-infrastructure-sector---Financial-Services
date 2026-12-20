# Platform integration contract

The Atlas publishes a versioned, read-only, machine-readable view of its **published, public** data at `/api/v1/integrations/*`. The contract is named `applied-insight-sector-atlas`. It is identical across sector atlases, so a future unified 16-sector Critical Infrastructure Intelligence platform and the analytical products built around it can consume any sector the same way. The in-app page `/integrations` shows the live manifest.

Contract version: **1.0.0**. Additive changes (new fields or endpoints) keep the major version; removing or renaming a field raises it.

## Envelope

Every response carries:

```json
{
  "contract": {"name": "applied-insight-sector-atlas", "version": "1.0.0", "kind": "network"},
  "sector": {"slug": "financial-services", "name": "Financial Services", "number": 9, "of": 16, "classification_roots": ["52"]},
  "generated": "2026-12-20",
  "publisher": "Applied Insight",
  "visibility": "published-public-only"
}
```

## Endpoints and intended consumers

| Endpoint | Consumer | Content |
|---|---|---|
| `GET /integrations/manifest` | Unified 16-sector platform | Entity and relationship types, content counts, metrics, datasets, consumer map |
| `GET /integrations/network?scope=all\|knowledge-graph\|cross-sector\|financial-flows` | Network Dynamics Engine | Typed nodes and edges. Node ids are namespaced `financial-services/<type>:<slug>` so graphs from several sectors merge without collisions. Edge `weight` is `null`: links are qualitative, and no flow quantity is invented |
| `GET /integrations/observations?metric=&entity=&region=&dataset=&period=&offset=&limit=` | MarketAnalytics360 | Tidy statistical rows with value, unit, period, region, source, dataset version and retrieval time. Missing and suppressed values are `null` with a `suppression_status`, never 0 |
| `GET /integrations/regulatory-graph` | Regulatory Intelligence Knowledge Graph | Regulatory documents with legal status, verification date and version history, plus their graph links to the rest of the Atlas |
| `GET /integrations/cyber-defense` | Autonomous Cyber Defense platform | Threat categories and defensive controls aligned to NIST CSF 2.0 functions, with the threats each control addresses |

## Guarantees

- Only records with `status == "published"` and a public classification are served (`public_filter`). Private assessments, user data and the review queue are never reachable.
- State is the finest geography. No institution-level rows, identifiers, branch or facility locations, account data or security posture of any organisation.
- Every observation keeps its own period, source and dataset version; series from different programmes are not merged.
- The cyber-defense feed is defensive knowledge only: no exploits, techniques or vulnerability data about real organisations.

## Status

The contract is implemented and covered by API tests in `tests/api/test_public_api.py`. None of the consuming platforms exists in this repository, so cross-system integration has not been tested.
