# Financial Services Intelligence Atlas

**Applied Insight · Critical Infrastructure Intelligence · Sector 09 of 16**

The Financial Services Intelligence Atlas is an educational intelligence platform for the US Financial Services Sector. It covers:
- the nine sector components;
- banking, payments and economic statistics from official sources;
- interactive financial-flow visualisations;
- a knowledge graph;
- defensive cybersecurity and resilience guidance;
- regulatory intelligence;
- a simulation laboratory;
- a learning academy.

It shares its architecture, design system and contracts with the Chemical Intelligence Atlas (Sector 01), and it is built to plug into a unified 16-sector platform.

> Every number comes from an official source, with its period, dataset version and limitations. Missing data is shown as missing. The finest geography is the state. Nothing in the Atlas identifies or assesses a real institution, branch or system.

![National overview, dark theme](docs/screenshots/overview.png)

## What is in it

| Area | Highlights |
|---|---|
| **Explore** | National overview, financial ecosystem, state atlas, knowledge graph (650 nodes, 4,862 edges), cross-sector dependencies with all 16 sectors |
| **Sector components** | Depository institutions, credit unions, insurance, capital markets, investment management, payment systems, financial market utilities, consumer and commercial credit, housing finance (an editorial grouping, see `IMPLEMENTATION_PLAN.md`) |
| **Industry** | NAICS 52 taxonomy (37 codes), 42 financial instruments in 10 classes, 20 institution types, 57 public organisations |
| **Intelligence** | Interactive payment journey across five rails and a flow explorer; banking statistics (FDIC, 2000–2025, by state); financial stability (bank failures since 1934, federal debt, Treasury rates); economy (CBP, BLS CES); 16 critical dependencies |
| **Security and resilience** | 33 technologies, 14 threat categories, 46 defensive controls by NIST CSF 2.0 function, 16 prudential safeguards with stability diagrams, 26 guidance topics, 16 incident case studies, 24 regulatory documents with legal status and verification dates |
| **Research and simulation** | Four seeded simulations on fictional systems: bank run and liquidity, interbank contagion, intraday settlement liquidity, processor outage recovery. Sensitivity over defensive levers only. Also a 98-work research index and an emerging-technology page |
| **Learn** | 19 courses, 57 lessons, 114 quiz questions; reports, share links and collections |
| **Platform** | Data registry and methodology, review queue, private maturity self-assessment, cited assistant, and the `/api/v1/integrations` contract |

## Data loaded

| Dataset | Source | Coverage |
|---|---|---|
| Banking aggregates by state | FDIC BankFind Suite | 2000–2025 |
| Bank failures | FDIC | 1934–2026 |
| Federal debt and Treasury average rates | Treasury Fiscal Data | 2005–2026 |
| FedACH and check volumes | Federal Reserve Board | 1989–2025 |
| Finance and insurance establishments, employment, payroll by state | Census County Business Patterns | 2022–2023 |
| Finance employment and earnings | BLS Current Employment Statistics | 2017–2026 |
| Research works | OpenAlex | 98 works |

Snapshots live in `data/seeds/snapshots/`, so the app works offline. `uv run atlas ingest <adapter>` re-fetches; new versions wait in the review queue until an administrator publishes them. See `DATA_SOURCES.md`, `DATA_DICTIONARY.md` and `METHODOLOGY.md`.

## Quick start

Prerequisites: Python 3.13 with [uv](https://docs.astral.sh/uv/), Node 22+ with pnpm.

```bash
pnpm setup            # uv sync, pnpm install, migrate, seed
pnpm dev:api          # API on http://localhost:8000 (docs at /api/docs)
pnpm dev:web          # web on http://localhost:3000
```

No API keys are needed. Copy `.env.example` to `.env` for optional settings (PostgreSQL, the generative assistant).

Make yourself an administrator after signing up:

```bash
uv run atlas set-role you@example.com admin
```

## Tests

```bash
pnpm test:api         # pytest (86 tests)
pnpm test:web         # vitest
pnpm test:e2e         # Playwright: every route, user flows, axe accessibility, mobile
pnpm typecheck && uv run ruff check .
```

## Platform integration

`/api/v1/integrations/*` publishes the versioned `applied-insight-sector-atlas` contract. It feeds the unified Critical Infrastructure Intelligence platform, the Network Dynamics Engine, MarketAnalytics360, the Regulatory Intelligence Knowledge Graph and the Autonomous Cyber Defense platform. See `docs/INTEGRATIONS.md`.

## Documentation

- `ARCHITECTURE.md`: system design
- `IMPLEMENTATION_PLAN.md`: what is done, tested, pending and blocked
- `METHODOLOGY.md`, `DISCLOSURE_POLICY.md`: data handling and disclosure rules
- `DATA_SOURCES.md`, `DATA_DICTIONARY.md`: generated from the registry
- `docs/INTEGRATIONS.md`: platform contract
- `docs/DESIGN_SYSTEM.md`: Applied Insight design system
- `CHANGELOG.md`

## Status and caveats

This is educational software. The regulatory, resilience and cyber content is original summary text that cites public sources. It has not been reviewed by subject-matter experts or counsel. Legal statuses carry a verification date and will go stale. Simulations are synthetic and are not forecasts.
