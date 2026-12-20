# Methodology

## Principles

1. **Observed, dated, sourced.** Every statistic is an observation published by a named source for a stated period. The Atlas stores it with that period and never relabels it as "current".
2. **No invention.** The platform does not estimate, interpolate, forecast or back-fill missing values. An indicator without verified data is shown as *not available*, with the reason.
3. **Missing is not zero.** A withheld or absent value is stored as NULL with a suppression status and is rendered as a dash, excluded from totals and rankings, and drawn in a separate "no data" colour on maps. A year in which the FDIC lists no bank failures is a published zero, not a missing value.
4. **Like with like.** Figures from different programmes are never combined into one series, even when they share a name (for example FDIC bank employees, CBP employment and BLS CES employment).

## Indicators and their caveats

- **FDIC-insured institutions, assets, deposits and employees (FDIC BankFind historical summary).** Year-end aggregates by state, 2000 to the last full year, for commercial banks and savings institutions. Institutions are assigned to the state of their **headquarters**, so a nationwide bank's assets appear in one state; these are not branch locations. The "all insured institutions" series is computed by the platform as the sum of the two published class rows and is produced only when both rows exist. The FDIC publishes the institution count for savings institutions in a different field (`COUNT`) from commercial banks (`BANKS`); the adapter reads each from the right field and the national totals match the FDIC's published year-end counts (for example 9,904 in 2000; 4,327 in 2025). Dollar values are nominal. Credit unions (NCUA-insured) are not included.
- **Bank failures (FDIC failed-bank list).** Failures and assistance transactions counted by calendar year since 1934, with the total assets of the failed institutions. Individual institution rows are aggregated in memory and never stored. Assets are those at the last report before failure, not losses to the Deposit Insurance Fund. The current year is flagged *partial year*; the overview's "latest full year" card skips it.
- **Federal Reserve payment services (FedACH and check).** Annual volume, value and average value per item as published in the Federal Reserve Board's tables. They describe the Federal Reserve Banks' own services only, not the whole ACH network, card networks, Fedwire, RTP or FedNow. Footnoted years carry a quality flag.
- **Establishments, employment, payroll (County Business Patterns, NAICS 52).** Establishments with paid employees; mid-March employment; annual payroll; reference years 2017, 2022 and 2023, by state and nationally, for NAICS 52 and its 3- and 4-digit groups. CBP excludes NAICS 525 (funds, trusts and other financial vehicles). The Census Bureau applies noise infusion and withholds some cells; its flags are preserved and withheld cells are NULL. NAICS 2017 and 2022 definitions differ for some detailed codes.
- **Monthly employment (BLS Current Employment Statistics).** Seasonally adjusted all-employee estimates for finance and insurance and its main subsectors. The keyless BLS API returns at most ten years, so the series starts in 2017. Recent months are preliminary and revised; each refresh is a new dataset version. BLS publishes average hourly earnings only for the **Financial Activities supersector** (finance and insurance plus real estate); that series is stored under its own entity and never labelled as finance and insurance.
- **Treasury debt and interest rates (Treasury Fiscal Data).** Total public debt outstanding and debt held by the public at the last record date of each year (the current year is year-to-date), and month-end average interest rates on marketable and interest-bearing Treasury securities since 2005. Average rates are a cost of outstanding debt, not market yields.
- **Not loaded** (shown as not available): credit union statistics (NCUA), Fedwire Funds and Securities volumes (the Board's page had no machine-readable table when retrieved), the Federal Reserve Payments Study, insurance industry aggregates (NAIC data are not freely redistributable in bulk), securities market size, and the Financial Accounts of the United States (Z.1). FRED's CSV endpoint refused automated requests from the build environment.

## Disclosure control

State is the finest geography. Institution-level source rows are aggregated before storage and identifiers (FDIC certificate numbers, RSSD IDs, names) are discarded. Cells withheld by the source stay withheld. Platform aggregates built from fewer than three reporting units are suppressed (`ATLAS_MIN_CELL_SIZE`); the current snapshots contain no such platform cells because every published aggregate comes from the source already aggregated or from national annual totals.

## Content

Explanatory content (sector components, instruments, institution types, dependencies, technologies, threats, controls, safeguards, guidance, regulations, incidents, organisations, courses) is original summary text written for the Atlas, each record citing registry sources. Incident case studies report findings from official reports (for example the Financial Crisis Inquiry Commission, the CFTC–SEC flash-crash report, the Federal Reserve's review of Silicon Valley Bank, FSOC annual reports) and separate documented facts from unknowns; dates are given only to the precision the official source supports. Regulatory entries record a legal status and the date it was last verified (2026-12-20); several are mid-transition and say so. Instrument profiles describe instrument *types*; ISO 10962 (CFI) categories are given only where the mapping is unambiguous.

## Sector components

The Atlas organises the sector into nine components: depository institutions, credit unions, insurance, capital markets, investment management, payment systems, financial market utilities, consumer and commercial credit, and housing finance. This grouping is editorial — chosen to give each major function its own page — and is not an official Treasury or CISA taxonomy. Each component maps to the closest NAICS codes for statistics; a component and a statistical category rarely match exactly.

## Knowledge graph

Nodes are published records and categories; edges are derived from the cross-references in the seed content. Each edge stores its source, an evidence statement, a confidence level, a verification status and a review date. Financial-flow and cross-sector edges link **categories** of participants and sectors, labelled *documented*, *widely accepted*, *editorial* or *illustrative*; widths in diagrams are uniform because no flow quantities are loaded.

## Simulations

All four models are synthetic teaching models on fictional banks and payment systems with abstract units: bank-run liquidity (Monte Carlo), interbank contagion (network cascade), settlement liquidity and gridlock (system dynamics, deterministic) and processor-outage recovery (discrete-event). Results depend on the stated assumptions, are reproducible from the seed and are labelled synthetic in the UI and in exports. Monte Carlo outputs show the median with a 5th–95th percentile band. Sensitivity analysis varies defensive levers (liquidity buffers, capital, contingency funding, recovery capacity and similar) one at a time; the models do not search for damaging scenarios and cannot be pointed at real institutions.

## Maturity self-assessment

Thirteen domains, four practices each, rated 0–5 (0 = not assessed). A domain score is the mean of its **rated** practices; unrated practices are excluded rather than counted as zero. The overall score is the mean of rated domains. The roadmap lists practices at level 1 ("Now"), level 2 ("Next") and level 3 without confirmed evidence ("Later"). This is an educational instrument designed for this platform; it is not the FFIEC Cybersecurity Assessment Tool (retired in 2025), a NIST assessment, an examination, a certification or evidence of regulatory compliance.

## Assistant

Requests are screened for unsafe or out-of-scope intent (fraud, money laundering, sanctions evasion, market manipulation, attacks on financial systems, targeting real institutions, prompt injection), then answered from the top-ranked passages of published Atlas content. Without an API key the answer is the passages themselves; with one, a model writes a short answer restricted to those passages and must cite them. Citations are registry sources attached to the retrieved records, so they cannot be invented. Retrieved text is treated as data, not instructions. The assistant gives no investment, legal or tax advice.

## Research index

Publications are retrieved from OpenAlex by fixed topic queries (financial stability, systemic risk, payment systems, financial-sector cybersecurity, operational resilience, fintech) and ranked by citation count. This is a bibliographic convenience, not a systematic review: some highly cited results are only loosely related to the financial services sector, and inclusion is not endorsement.
