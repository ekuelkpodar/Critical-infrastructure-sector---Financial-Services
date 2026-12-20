# Changelog

## 0.1.0 — 2026-12-20 (unreleased)

First working version of the Financial Services Intelligence Atlas (Sector 09 of 16). It is built on the Chemical Intelligence Atlas framework and keeps its architecture, the Applied Insight design system and the publication and disclosure rules.

### Added
- **Schema:** 45 tables and 4 views (`banking_statistics`, `payment_statistics`, `economic_indicators`, `public_finance_statistics`), with new models for financial instruments, instrument classes, institution types, critical dependencies and prudential safeguards.
- **Ingestion adapters** for:
  - FDIC BankFind (state banking aggregates, bank failures);
  - Treasury Fiscal Data (debt, average interest rates);
  - Federal Reserve payment services (FedACH, checks);
  - Census County Business Patterns (NAICS 52);
  - BLS CES;
  - OpenAlex.

  Snapshots dated 2026-12-20 hold 23,018 observations.
- **Content:**
  - nine sector components;
  - 37 NAICS 52 industries and 12 ecosystem categories;
  - 42 instruments in 10 classes;
  - 20 institution types;
  - 16 critical dependencies;
  - 16 prudential safeguards;
  - 33 technologies;
  - 14 threat categories;
  - 46 controls;
  - 26 guidance topics;
  - 16 incident case studies;
  - 24 regulatory documents with status and verification date;
  - 57 organisations;
  - 19 courses;
  - cross-sector links to all 16 sectors.

  The knowledge graph has 650 nodes and 4,862 edges.
- **Front end:** 40 modules in 8 groups, including:
  - an interactive payment journey across five rails;
  - a financial flow explorer;
  - banking, stability and economy dashboards;
  - stability diagrams (overlapping safeguards, liquidity bow-tie, safety-net layers, lines of defence);
  - a platform integrations page.
- **Simulation laboratory:** four synthetic models (bank run and liquidity, interbank contagion, settlement liquidity, processor outage recovery). Sensitivity analysis varies defensive levers only.
- **Versioned integration contract** at `/api/v1/integrations/*` (manifest, network, observations, regulatory graph, cyber defence) for the unified 16-sector platform and related products. See `docs/INTEGRATIONS.md`.
- **Assistant screening** extended to decline requests for:
  - fraud methods;
  - account takeover;
  - sanctions evasion;
  - attack planning;
  - institution-specific weaknesses.
- **Tests:** 86 API tests, 12 unit tests and 99 end-to-end, accessibility and mobile tests, all passing.
- **Tooling:**
  - `scripts/export_schema.py` regenerates `database/schemas/schema.postgresql.sql`;
  - `ATLAS_E2E_CHROMIUM` points Playwright and the screenshot script at a specific Chromium binary.

### Removed
- Chemical-specific modules, adapters (FAOSTAT, EPA TRI, PubChem, Census trade) and the 3D molecule viewer.

### Fixed during verification
- FDIC savings-institution rows store their institution count in `COUNT`, not `BANKS`. As a result, savings institutions showed zero before 2025 and the national totals were too low. The parser now reads the right field, the snapshot was re-fetched, and a regression test was added.
- The BLS series `CES5552000003` does not exist. Average hourly earnings now come from the Financial activities supersector (`CES5500000003`), labelled as such and not as NAICS 52.
- Percent values were shown with a "+" sign (for example, a Treasury rate of "+3.6%"). Signs now appear only on change measures.
- The contagion network sent tier names where the front end expected numeric layers.
- The `treasury-ocip` source URL returned HTTP 404. It now points to Treasury's Office of Financial Institutions page.
