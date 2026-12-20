# Implementation plan and status

What is **done and tested**, **done but only partly tested**, **pending** and **blocked** in the Financial Services Intelligence Atlas (Sector 09 of 16). Last updated 2026-12-20.

Legend: ✅ implemented and covered by automated tests · 🟡 implemented, checked by hand or only partly tested · ⬜ not implemented · ⛔ blocked on something external.

## Origin and scope decisions

- The build request named a specification file, `Financial-Services-Atlas-Claude-Code.md`. **That file is not in this repository**, and no copy was found anywhere else. The Atlas was built from the written request and the Chemical Intelligence Atlas, which served as the architectural, visual and functional blueprint. Where the missing specification may have set requirements (exact module list, acceptance criteria, wording), the choices below are editorial and can be revised.
- **The nine components.** The request asked for "all nine Treasury financial sector components". Treasury and CISA do not publish one authoritative list of nine. The Atlas uses this editorial grouping, which is stated as editorial on `/segments`:
  1. Depository institutions
  2. Credit unions
  3. Insurance
  4. Capital markets
  5. Investment management
  6. Payment systems
  7. Financial market utilities
  8. Consumer and commercial credit
  9. Housing finance

  Each segment maps to NAICS 52 codes, instruments, institution types and dependencies.
- **Finest geography is the state.** The Atlas holds no data about individual institutions, branches, data centres, account numbers or identifiers (RSSD, CERT, LEI). The FDIC data is loaded as state and national aggregates only.

## Verification performed (2026-12-20)

| Check | Result |
|---|---|
| `atlas migrate` + `atlas seed` on a fresh SQLite database | 0 warnings, 0 dangling references; knowledge graph 650 nodes / 4,862 edges |
| `uv run pytest tests/api` (SQLite) | 86 passed |
| `pnpm test:web` (Vitest) | 12 passed |
| `pnpm typecheck`, `uv run ruff check .` | clean |
| `next build` | succeeds |
| `pnpm test:e2e` (Playwright, Chromium, against `atlas serve` + `next start`) | 99 passed: every navigation route renders without errors, the user flows, axe WCAG 2.2 AA scans of 10 pages in light and dark themes with no serious or critical violations, and the mobile layout checks and navigation drawer |
| Statistical observations loaded | 23,018 across 6 statistical datasets, plus 98 OpenAlex research records |
| Live data verification | Every loaded dataset was fetched from its public source on 2026-12-20 and spot-checked against the publisher's own figures (see "Data sources" below) |

Not verified in this environment:
- PostgreSQL (the suite supports `ATLAS_TEST_DATABASE_URL`; no PostgreSQL server was available);
- Docker images and `docker compose up`;
- Firefox and Safari;
- screen-reader testing;
- the generative assistant path (no API key);
- GitHub Actions on this branch (the workflow is unchanged from the blueprint, which passed there).

## Data sources

| Dataset | Source | Coverage loaded | Verification |
|---|---|---|---|
| `fdic-state-banking` | FDIC BankFind Suite, historical summary (`/api/summary`) | 2000–2025, 50 states + DC + territories + national; commercial banks and savings institutions; institutions, assets, deposits, net income, offices | ✅ National insured-institution counts match FDIC's published totals (2000: 9,904; 2008: 8,305; 2025: 4,327). A parser bug (savings-institution rows keep the count in `COUNT`, not `BANKS`) was found during verification and fixed, with a regression test |
| `fdic-bank-failures` | FDIC failures and assistance transactions | 1934–2026, national by year | ✅ 2023 shows the five failures, including SVB, Signature and First Republic |
| `treasury-debt-rates` | Treasury Fiscal Data: Debt to the Penny; average interest rates | 2005–2026-11 | ✅ |
| `frb-payment-services` | Federal Reserve Board, FedACH and check-service volume tables | 1989–2025 | ✅ 2025 FedACH: 21.585 billion items, $47.1 trillion |
| `census-cbp-naics52` | Census County Business Patterns bulk files, NAICS 52 by state | 2022, 2023 | ✅ 2023: 469,382 establishments, about 6.99 million employees |
| `bls-finance-employment` | BLS Current Employment Statistics | 2017-01 to 2026-11 | ✅ `CES5552000003` does not exist, so the earnings series is the Financial activities supersector (`CES5500000003`), labelled as such and not as NAICS 52 |
| `openalex-financial-sector-works` | OpenAlex | 98 works | ✅ |

Registered but **not loaded**, and shown as unavailable in the UI:
- Fedwire Funds and Securities (the FRB page has no machine-readable table);
- FRED (HTTP 403 from this environment);
- NCUA call reports;
- NAIC insurance statistics;
- Federal Reserve Z.1 financial accounts;
- BEA GDP by industry;
- SEC/FINRA market structure data;
- Census Economic Census (needs an API key).

## Phase 1 — Foundation

| Item | Status |
|---|---|
| Monorepo (uv + pnpm), settings, `atlas` CLI | ✅ |
| Schema: 45 tables + 4 views (`banking_statistics`, `payment_statistics`, `economic_indicators`, `public_finance_statistics`), Alembic migration | ✅ (PostgreSQL 🟡 not run here) |
| Publication workflow, classifications, roles; disclosure layer with FS deny-list (account and routing numbers, institution identifiers, branch locations) | ✅ |
| Source registry (74 curated sources, 7 datasets, 16 metrics, each with limitations) | ✅ |
| Applied Insight design system, Sector 09 shell, 8 groups / 40 modules, command palette, guided tour, light/dark | ✅ |
| Docker Compose, Dockerfiles, CI workflow | 🟡 inherited from the blueprint, not run here |

## Phase 2 — Core intelligence

| Item | Status |
|---|---|
| National overview: KPIs with period, source and limitations (institutions, assets, deposits, failures, FedACH, check volume, CBP employment, federal debt, Treasury rate) | ✅ |
| Nine components (`/segments`) with NAICS crosswalk and CBP statistics | ✅ |
| Banking and payments statistics explorers; financial stability (failures, failed-bank assets, debt); economy | ✅ |
| Industry taxonomy (37 NAICS 52 codes), ecosystem (12 categories), organisations (57 public bodies and associations) | ✅ |
| Financial instruments (42 in 10 CFI-aligned classes), institution types (20), critical dependencies (16), prudential safeguards (16) | ✅ |
| Geographic atlas (state choropleth of FDIC and CBP measures, change layer, table) | ✅ |
| Insurance, credit-union and securities-market statistics | ⬜ sources registered; shown as not available |

## Phase 3 — Relationships and flows

| Item | Status |
|---|---|
| Knowledge graph: 650 nodes, 4,862 edges, per-edge source, evidence and confidence | ✅ |
| Financial flows: an interactive payment journey across five rails (card, ACH, wire, instant, check), FedACH and check volume charts, and a flow explorer (Sankey) of participant categories | ✅ |
| Cross-sector dependencies with all 16 sectors | ✅ |
| Quantified flow widths | ⬜ widths are uniform and labelled as such |

## Phase 4 — Security, resilience and regulation

| Item | Status |
|---|---|
| Financial technology layers (33 technologies), threat categories (14), control library (46 controls across the CSF 2.0 functions) | ✅ |
| Physical security, business continuity, resilience guidance (26 topics); stability diagrams (overlapping safeguards, liquidity bow-tie, safety-net layers, three lines of defence) | ✅ |
| Incident library (16 public case studies, 49 lessons) | ✅ |
| Regulatory library: 24 documents, 57 version entries, each with a legal status and a verification date | ✅; 🟡 see re-verification list below |
| Private maturity self-assessment (13 domains, 52 practices) | ✅ |

Regulatory items that **must be re-verified** before anyone relies on them, because they were changing at the time of writing:
- CIRCIA final rule timing;
- the CFPB section 1033 open-banking rule (litigation and reconsideration);
- GENIUS Act implementing rules;
- the US Basel III endgame final rule;
- interagency third-party risk guidance updates;
- the Sheltered Harbor operating status.

The FFIEC Cybersecurity Assessment Tool is recorded as retired (31 August 2025).

Content in this phase is original educational summary text citing public sources. It has **not** been reviewed by subject-matter experts or counsel.

## Phase 5 — Research, simulation and learning

| Item | Status |
|---|---|
| Simulation lab, all on fictional systems:<br>• bank run and liquidity buffers (Monte Carlo)<br>• interbank contagion (network)<br>• intraday settlement liquidity (system dynamics)<br>• processor outage recovery (discrete-event)<br>Sensitivity analysis over defensive levers only | ✅ |
| Research index (98 OpenAlex works), learning academy (19 courses, 57 lessons, 114 quiz questions) | ✅ |
| Assistant: retrieval with citations; declines requests for fraud methods, account takeover, sanctions evasion, attack planning or institution-specific weaknesses | ✅ retrieval; 🟡 generative path not exercised |

## Phase 6 — Platform integration

| Item | Status |
|---|---|
| `/api/v1/integrations/*` contract `applied-insight-sector-atlas` v1.0.0: manifest, network, observations, regulatory graph, cyber-defence | ✅ (`docs/INTEGRATIONS.md`) |
| Unified 16-sector platform, Network Dynamics Engine, MarketAnalytics360, Regulatory Intelligence Knowledge Graph, Autonomous Cyber Defense | 🟡 contract is published and tested here; **none of those consumers exists in this repository**, so end-to-end integration is untested |
| Accounts, sessions, CSRF, rate limiting, audit log, review queue, share links, collections | ✅ inherited and retested |

## Known limitations

- FDIC aggregates are by charter class (commercial banks, savings institutions), not by size class or business model.
- CBP covers 2022 and 2023 only; BLS CES from 2017.
- The snapshots are dated 2026-12-20; nothing refreshes them automatically (`atlas ingest <dataset>` re-fetches; output lands in the review queue).
- Unused schema tables (`bookmarks`, `reports`) are kept for parity with the blueprint.

## Next steps, in priority order

1. Locate or recreate the original specification and reconcile it with this build.
2. Run the test suite on PostgreSQL and the CI workflow on this branch; run `docker compose up --build`.
3. Load NCUA, NAIC, Z.1 and Fedwire data (adapters needed).
4. Expert and legal review of the regulatory, resilience and cyber content; re-verify the list above.
5. Exercise the generative assistant with an API key, including adversarial prompts.
6. Manual accessibility audit and device testing.
