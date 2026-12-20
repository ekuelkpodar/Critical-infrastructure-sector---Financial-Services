# Data sources

_Generated from the source registry by `scripts/generate_data_docs.py`; edit `data/seeds/sources.yaml`, not this file._

Every statistic and every content record in the Atlas cites one or more of the sources below. A source being listed does **not** mean all of its data is loaded: the **Datasets** table shows exactly what is in the database, and the status column is the truth about coverage.

## Datasets

| Dataset | Source | Status | Version (retrieved) | Rows | Update frequency | Coverage | Limitations |
|---|---|---|---|---|---|---|---|
| **BLS Current Employment Statistics - finance and insurance** (`bls-finance-employment`) | Current Employment Statistics | Loaded | 2026-12-20 | 714 | Monthly | United States; most recent ten years, monthly | CES is a sample-based estimate of payroll jobs and is revised. Recent months are preliminary. Self-employed workers are excluded. |
| **County Business Patterns - finance and insurance by state** (`census-cbp-naics52`) | County Business Patterns | Loaded | 2026-12-20 | 4,056 | Annual | United States and states; reference years 2022 and 2023 | CBP covers establishments with paid employees. It excludes most of NAICS 525 (funds, trusts and other financial vehicles), so 525 is not shown. Cells with fewer than three establishments are withheld and noise is infused into employment and payroll; noise flags are preserved and missing rows are stored as suppressed, never as zero. 2022 files use NAICS 2017 and 2023 files use NAICS 2022; the 4-digit groups shown are defined identically in both. |
| **FDIC historical banking aggregates by state** (`fdic-state-banking`) | FDIC BankFind Suite API | Loaded | 2026-12-20 | 16,224 | Annual (year-end) | United States (states and territories) and the 50 states and DC; years 2000 to the latest full year | Institutions are assigned to the state of their headquarters, so the assets and deposits of an institution operating in many states are all counted in one state. State figures therefore describe where institutions are chartered and headquartered, not where customers or branches are. Credit unions are insured by the NCUA and are not included. Values are nominal dollars. |
| **FDIC-insured institution failures by year** (`fdic-bank-failures`) | Bank Failures and Assistance Data | Loaded | 2026-12-20 | 181 | As failures occur | United States; 1934 to the retrieval date | Counts include assistance transactions as listed by the FDIC. Assets are as of the last report before failure, in nominal dollars, and are not a measure of losses. The current year is partial. Credit union failures (NCUA) are not included. |
| **Federal Reserve payment services - FedACH and check collection** (`frb-payment-services`) | FedACH Services annual statistics | Loaded | 2026-12-20 | 222 | Annual | United States; FedACH and check collection, 1989 to the latest full year | These are the Federal Reserve Banks' services only. They are not totals for the whole ACH network (a private-sector operator also processes ACH payments) or for all checks written. Values are nominal dollars. Fedwire Funds statistics could not be parsed from the Board's page on 2026-12-20 and are not loaded. |
| **Federal debt outstanding and average interest rates on Treasury securities** (`treasury-debt-rates`) | Fiscal Data (Debt to the Penny; Average Interest Rates on U.S. Treasury Securities) | Loaded | 2026-12-20 | 1,621 | Daily (debt) and monthly (rates) | United States; 2005 to the retrieval date | Debt figures are nominal dollars on the record date shown. Average interest rates are weighted averages of outstanding securities' coupon or yield at issue, not current market yields. |
| **OpenAlex research metadata snapshot** (`openalex-financial-sector-works`) | OpenAlex | Loaded | 2026-12-20 | 98 | On demand | Research works published since 2005 | Selection is automated and citation-ranked, so recent work and work outside OpenAlex's coverage is under-represented. Inclusion is not an endorsement. |

## How to refresh a dataset

```bash
uv run atlas ingest <fdic-banking|fdic-failures|cbp|bls|treasury|frb-payments|openalex>   # download, validate, store as a new version (status: validated)
uv run atlas review list                                           # see the review queue
uv run atlas review approve <id>                                   # publish (administrator action; also available at /admin)
```

No adapter needs an API key. Snapshots are written to `data/seeds/snapshots/<dataset>/<date>.json` so a clone can be seeded without network access. Raw downloads go to `data/raw/` (git-ignored). FDIC data is requested as state and national aggregates; no institution-level rows, identifiers or branch locations are fetched or stored.

## Source registry

| Source | Publisher | Licence or terms | Access | Used for |
|---|---|---|---|---|
| [American Council of Life Insurers](https://www.acli.com/) | ACLI | Facts summarised; no content reproduced | manual | — |
| [American Bankers Association](https://www.aba.com/) | American Bankers Association | Facts summarised; no content reproduced | manual | — |
| Applied Insight editorial content | Applied Insight | Educational content written for this platform | manual | Explanatory text written for the Atlas. Not a statistical source. |
| Applied Insight synthetic data | Applied Insight | Fictional data | generated | Fictional networks and parameters used only by the Simulation Laboratory. |
| [Bank for International Settlements](https://www.bis.org/) | Bank for International Settlements | BIS terms of use | manual | — |
| [Basel Committee on Banking Supervision](https://www.bis.org/bcbs/) | Bank for International Settlements | BIS terms of use | manual | — |
| [Committee on Payments and Market Infrastructures](https://www.bis.org/committees/cpmi/overview) | Bank for International Settlements | Facts summarised; no content reproduced | manual | — |
| [Basel III international regulatory framework for banks](https://www.bis.org/bcbs/basel3.htm) | Basel Committee on Banking Supervision | BIS terms of use | manual | — |
| [Basel III leverage ratio framework and disclosure requirements](https://www.bis.org/publ/bcbs270.htm) | Basel Committee on Banking Supervision | BIS terms of use | manual | — |
| [Basel III: The Liquidity Coverage Ratio and liquidity risk monitoring tools](https://www.bis.org/publ/bcbs238.htm) | Basel Committee on Banking Supervision | BIS terms of use | manual | — |
| [Basel III: the net stable funding ratio](https://www.bis.org/bcbs/publ/d295.htm) | Basel Committee on Banking Supervision | BIS terms of use | manual | — |
| [Principles for operational resilience (March 2021)](https://www.bis.org/bcbs/publ/d516.htm) | Basel Committee on Banking Supervision | BIS terms of use | manual | — |
| [Principles for the effective management and supervision of climate-related financial risks (June 2022)](https://www.bis.org/bcbs/publ/d532.htm) | Basel Committee on Banking Supervision | BIS terms of use | manual | — |
| [Agencies issue final guidance on third-party risk management (6 Jun 2023)](https://www.federalreserve.gov/newsevents/pressreleases/bcreg20230606a.htm) | Board of Governors of the Federal Reserve System | U.S. Government work (public domain) | manual | — |
| [Agencies propose updated third-party risk management guidance (11 Sep 2026)](https://www.federalreserve.gov/newsevents/pressreleases/bcreg20260911a.htm) | Board of Governors of the Federal Reserve System | U.S. Government work (public domain) | manual | — |
| [Agencies update guidance on liquidity risks and contingency planning (28 Jul 2023)](https://www.federalreserve.gov/newsevents/pressreleases/bcreg20230728a.htm) | Board of Governors of the Federal Reserve System | U.S. Government work (public domain) | manual | — |
| [Central Bank Digital Currency (CBDC)](https://www.federalreserve.gov/central-bank-digital-currency.htm) | Board of Governors of the Federal Reserve System | U.S. Government work (public domain) | manual | — |
| [Check Services annual statistics](https://www.federalreserve.gov/paymentsystems/check_commcheckcolannual.htm) | Board of Governors of the Federal Reserve System | U.S. Government work (public domain) | bulk_download | — |
| [Designated Financial Market Utilities](https://www.federalreserve.gov/paymentsystems/designated_fmu_about.htm) | Board of Governors of the Federal Reserve System | U.S. Government work (public domain) | manual | — |
| [Fact Sheet on Draft Final Rules to Modernize the Regulatory Capital Framework (10 Dec 2026)](https://www.federalreserve.gov/aboutthefed/boardmeetings/files/fact-sheet-20261210.pdf) | Board of Governors of the Federal Reserve System | U.S. Government work (public domain) | manual | — |
| [FedACH Services annual statistics](https://www.federalreserve.gov/paymentsystems/fedach_yearlycomm.htm) | Board of Governors of the Federal Reserve System | U.S. Government work (public domain) | bulk_download | — |
| [Federal Reserve Banks](https://www.federalreserve.gov/aboutthefed/structure-federal-reserve-banks.htm) | Board of Governors of the Federal Reserve System | U.S. Government work (public domain) | manual | — |
| [Federal Reserve Board announces it will make available additional funding to eligible depository institutions (Bank Term Funding Program, 12 March 2023)](https://www.federalreserve.gov/newsevents/pressreleases/monetary20230312a.htm) | Board of Governors of the Federal Reserve System | U.S. Government work (public domain) | manual | — |
| [Federal Reserve Payments Study](https://www.federalreserve.gov/paymentsystems/fr-payments-study.htm) | Board of Governors of the Federal Reserve System | U.S. Government work (public domain) | manual | — |
| [Federal Reserve announces that its new system for instant payments, the FedNow Service, is now live (press release, July 20, 2023)](https://www.federalreserve.gov/newsevents/pressreleases/other20230720a.htm) | Board of Governors of the Federal Reserve System | U.S. Government work (public domain) | manual | — |
| [Federal Reserve issues FOMC statement (15 March 2020)](https://www.federalreserve.gov/newsevents/pressreleases/monetary20200315a.htm) | Board of Governors of the Federal Reserve System | U.S. Government work (public domain) | manual | — |
| [Fedwire Funds Service annual statistics](https://www.federalreserve.gov/paymentsystems/fedfunds_ann.htm) | Board of Governors of the Federal Reserve System | U.S. Government work (public domain) | bulk_download | HTML statistics tables; parsed by the frb_payments adapter. |
| [Fedwire Securities Service annual statistics](https://www.federalreserve.gov/paymentsystems/fedsecs_ann.htm) | Board of Governors of the Federal Reserve System | U.S. Government work (public domain) | bulk_download | — |
| [Financial Accounts of the United States (Z.1)](https://www.federalreserve.gov/releases/z1/) | Board of Governors of the Federal Reserve System | U.S. Government work (public domain) | manual | — |
| [Financial Stability Report](https://www.federalreserve.gov/publications/financial-stability-report.htm) | Board of Governors of the Federal Reserve System | U.S. Government work (public domain) | manual | — |
| [Joint Statement by Treasury, Federal Reserve, and FDIC (12 March 2023)](https://www.federalreserve.gov/newsevents/pressreleases/monetary20230312b.htm) | Board of Governors of the Federal Reserve System | U.S. Government work (public domain) | manual | — |
| [Resolution Plans](https://www.federalreserve.gov/supervisionreg/resolution-plans.htm) | Board of Governors of the Federal Reserve System | U.S. Government work (public domain) | manual | — |
| [Review of the Federal Reserve's Supervision and Regulation of Silicon Valley Bank (April 2023)](https://www.federalreserve.gov/publications/review-of-the-federal-reserves-supervision-and-regulation-of-silicon-valley-bank.htm) | Board of Governors of the Federal Reserve System | U.S. Government work (public domain) | manual | — |
| [SR 20-24: Interagency Paper on Sound Practices to Strengthen Operational Resilience (revised 2 Jun 2026)](https://www.federalreserve.gov/supervisionreg/srletters/SR2024.htm) | Board of Governors of the Federal Reserve System | U.S. Government work (public domain) | manual | — |
| [SR 24-7: Sunset of the FFIEC Cybersecurity Assessment Tool](https://www.federalreserve.gov/supervisionreg/srletters/SR2407.htm) | Board of Governors of the Federal Reserve System | U.S. Government work (public domain) | manual | — |
| [Stress Tests and Capital Planning](https://www.federalreserve.gov/supervisionreg/stress-tests-capital-planning.htm) | Board of Governors of the Federal Reserve System | U.S. Government work (public domain) | manual | — |
| [Structure of the Federal Reserve System](https://www.federalreserve.gov/aboutthefed/structure-federal-reserve-system.htm) | Board of Governors of the Federal Reserve System | U.S. Government work (public domain) | manual | — |
| [Supervision and Regulation](https://www.federalreserve.gov/supervisionreg.htm) | Board of Governors of the Federal Reserve System | U.S. Government work (public domain) | manual | — |
| [CLS Group](https://www.cls-group.com/) | CLS Group | Facts summarised; no content reproduced | manual | — |
| [CME Group](https://www.cmegroup.com/) | CME Group Inc. | Facts summarised; no content reproduced | manual | — |
| [Principles for Financial Market Infrastructures](https://www.bis.org/cpmi/info_pfmi.htm) | CPMI and IOSCO | BIS terms of use | manual | — |
| [Capital One Announces Data Security Incident (company statement, 29 July 2019)](https://www.capitalone.com/about/newsroom/capital-one-announces-data-security-incident/) | Capital One | Company statement (summarised only) | manual | — |
| [Cboe Global Markets](https://www.cboe.com/) | Cboe Global Markets, Inc. | Facts summarised; no content reproduced | manual | — |
| [Commodity Futures Trading Commission](https://www.cftc.gov/) | Commodity Futures Trading Commission | U.S. Government work (public domain) | manual | — |
| [Conference of State Bank Supervisors](https://www.csbs.org/) | Conference of State Bank Supervisors | Publisher terms of use | manual | — |
| [Conference of State Bank Supervisors](https://www.csbs.org/) | Conference of State Bank Supervisors | Facts summarised; no content reproduced | manual | — |
| [Consumer Financial Protection Bureau](https://www.consumerfinance.gov/) | Consumer Financial Protection Bureau | U.S. Government work (public domain) | manual | — |
| [Personal financial data rights (compliance resources)](https://www.consumerfinance.gov/compliance/compliance-resources/other-applicable-requirements/personal-financial-data-rights/) | Consumer Financial Protection Bureau | U.S. Government work (public domain) | manual | — |
| [Required Rulemaking on Personal Financial Data Rights](https://www.consumerfinance.gov/rules-policy/final-rules/required-rulemaking-on-personal-financial-data-rights/) | Consumer Financial Protection Bureau | U.S. Government work (public domain) | manual | — |
| [Federal Home Loan Banks](https://www.fhlbanks.com/) | Council of Federal Home Loan Banks | Facts summarised; no content reproduced | manual | — |
| [Critical Infrastructure Sectors](https://www.cisa.gov/topics/critical-infrastructure-security-and-resilience/critical-infrastructure-sectors) | Cybersecurity and Infrastructure Security Agency | U.S. Government work (public domain) | manual | — |
| [Cross-Sector Cybersecurity Performance Goals](https://www.cisa.gov/cross-sector-cybersecurity-performance-goals) | Cybersecurity and Infrastructure Security Agency | U.S. Government work (public domain) | manual | — |
| [Cyber Incident Reporting for Critical Infrastructure Act (CIRCIA)](https://www.cisa.gov/topics/cyber-threats-and-advisories/information-sharing/cyber-incident-reporting-critical-infrastructure-act-2022-circia) | Cybersecurity and Infrastructure Security Agency | U.S. Government work (public domain) | manual | — |
| [Cybersecurity and Infrastructure Security Agency](https://www.cisa.gov/) | Cybersecurity and Infrastructure Security Agency | U.S. Government work (public domain) | manual | — |
| [Financial Services Sector](https://www.cisa.gov/topics/critical-infrastructure-security-and-resilience/critical-infrastructure-sectors/financial-services-sector) | Cybersecurity and Infrastructure Security Agency | U.S. Government work (public domain) | manual | — |
| [Known Exploited Vulnerabilities Catalog](https://www.cisa.gov/known-exploited-vulnerabilities-catalog) | Cybersecurity and Infrastructure Security Agency | U.S. Government work (public domain) | manual | — |
| [StopRansomware Guide](https://www.cisa.gov/stopransomware) | Cybersecurity and Infrastructure Security Agency | U.S. Government work (public domain) | manual | — |
| [Widespread IT Outage Due to CrowdStrike Update (alert, 19 July 2024)](https://www.cisa.gov/news-events/alerts/2024/07/19/widespread-it-outage-due-crowdstrike-update) | Cybersecurity and Infrastructure Security Agency | U.S. Government work (public domain) | manual | — |
| [The Depository Trust & Clearing Corporation](https://www.dtcc.com/) | DTCC | Facts summarised; no content reproduced | manual | — |
| [The Depository Trust & Clearing Corporation](https://www.dtcc.com/) | DTCC | Publisher terms of use | manual | — |
| [EMVCo specifications](https://www.emvco.com/) | EMVCo | EMVCo terms of use | manual | — |
| [Financial Action Task Force (FATF)](https://www.fatf-gafi.org/) | FATF | Publicly available | manual | — |
| [FINRA Regulatory Notice 13-25 - FINRA, the SEC and CFTC Issue Joint Advisory on Business Continuity Planning](https://www.finra.org/rules-guidance/notices/13-25) | FINRA | FINRA terms of use | manual | — |
| [Financial Industry Regulatory Authority](https://www.finra.org/) | FINRA | FINRA terms of use | manual | — |
| [SEC Regulation S-P compliance date reminder](https://www.finra.org/rules-guidance/guidance/sec-regulation-s-p-compliance-date-reminder-20251114) | FINRA | FINRA terms of use | manual | — |
| [Sheltered Harbor announces planned wind-down](https://www.fsisac.com/who-we-are/sheltered-harbor) | FS-ISAC | Facts summarised; no content reproduced | manual | shelteredharbor.org redirected to this page on 2026-12-20. |
| [Financial Services Sector Coordinating Council](https://fsscc.org/) | FSSCC | Copyrighted (summarised only) | manual | — |
| [Fannie Mae](https://www.fanniemae.com/) | Fannie Mae | Facts summarised; no content reproduced | manual | — |
| [Internet Crime Complaint Center](https://www.ic3.gov/) | Federal Bureau of Investigation | U.S. Government work (public domain) | manual | — |
| [Bank Failures and Assistance Data](https://www.fdic.gov/bank-failures) | Federal Deposit Insurance Corporation | U.S. Government work (public domain) | api | Failure records served by the BankFind failures endpoint; aggregated to national annual totals before storage. |
| [Deposit Insurance](https://www.fdic.gov/resources/deposit-insurance) | Federal Deposit Insurance Corporation | U.S. Government work (public domain) | manual | — |
| [FDIC BankFind Suite API](https://api.fdic.gov/banks/docs/) | Federal Deposit Insurance Corporation | U.S. Government work (public domain) | api | Keyless public API at api.fdic.gov/banks (verified 2026-12-20). |
| [Quarterly Banking Profile](https://www.fdic.gov/analysis/quarterly-banking-profile) | Federal Deposit Insurance Corporation | U.S. Government work (public domain) | manual | — |
| [Statistics on Depository Institutions](https://www.fdic.gov/analysis/statistics-depository-institutions) | Federal Deposit Insurance Corporation | U.S. Government work (public domain) | manual | — |
| [National Preparedness](https://www.fema.gov/emergency-managers/national-preparedness) | Federal Emergency Management Agency | U.S. Government work (public domain) | manual | — |
| [FFIEC IT Examination Handbook InfoBase](https://ithandbook.ffiec.gov/) | Federal Financial Institutions Examination Council | U.S. Government work (public domain) | manual | — |
| [Federal Financial Institutions Examination Council](https://www.ffiec.gov/) | Federal Financial Institutions Examination Council | U.S. Government work (public domain) | manual | — |
| [Federal Housing Finance Agency](https://www.fhfa.gov/) | Federal Housing Finance Agency | U.S. Government work (public domain) | manual | — |
| [Federal Housing Finance Agency](https://www.fhfa.gov/) | Federal Housing Finance Agency | U.S. Government work (public domain) | manual | — |
| [Enhanced Transparency and Public Accountability of the Supervisory Stress Test Models and Scenarios (final rule, 2 Oct 2026)](https://www.federalregister.gov/d/2026-20247) | Federal Register / Board of Governors of the Federal Reserve System | U.S. Government work (public domain) | manual | — |
| [Implementing the Federal Reserve Board's Responsibilities Under the GENIUS Act (proposed rule, 29 Sep 2026)](https://www.federalregister.gov/d/2026-19860) | Federal Register / Board of Governors of the Federal Reserve System | U.S. Government work (public domain) | manual | — |
| [Margin Requirements for Uncleared Swaps for Swap Dealers and Major Swap Participants (final rule, 17 Jul 2026)](https://www.federalregister.gov/d/2026-14509) | Federal Register / Commodity Futures Trading Commission | U.S. Government work (public domain) | manual | — |
| [Required Rulemaking on Personal Financial Data Rights (final rule, 18 Nov 2024)](https://www.federalregister.gov/d/2024-25079) | Federal Register / Consumer Financial Protection Bureau | U.S. Government work (public domain) | manual | — |
| [Cyber Incident Reporting for Critical Infrastructure Act (CIRCIA) Reporting Requirements (proposed rule, 4 Apr 2024)](https://www.federalregister.gov/d/2024-06526) | Federal Register / Cybersecurity and Infrastructure Security Agency | U.S. Government work (public domain) | manual | — |
| [Town Hall Meetings To Provide Input on CIRCIA Rulemaking (26 May 2026)](https://www.federalregister.gov/d/2026-10417) | Federal Register / Department of Homeland Security | U.S. Government work (public domain) | manual | — |
| [Approval Requirements for Issuance of Payment Stablecoins by Subsidiaries of FDIC-Supervised Insured Depository Institutions and GENIUS Act Requirements (final rule, 14 Dec 2026)](https://www.federalregister.gov/d/2026-25361) | Federal Register / Federal Deposit Insurance Corporation | U.S. Government work (public domain) | manual | — |
| [Interagency Guidance on Third-Party Relationships: Risk Management (9 Jun 2023)](https://www.federalregister.gov/d/2023-12340) | Federal Register / Federal Reserve Board | U.S. Government work (public domain) | manual | — |
| [Proposed Third-Party Risk Management Guidance (15 Sep 2026)](https://www.federalregister.gov/d/2026-18859) | Federal Register / Federal Reserve Board | U.S. Government work (public domain) | manual | — |
| [Standards for Safeguarding Customer Information (final rule, 9 Dec 2021)](https://www.federalregister.gov/d/2021-25736) | Federal Register / Federal Trade Commission | U.S. Government work (public domain) | manual | — |
| [Standards for Safeguarding Customer Information (notification amendment, 13 Nov 2023)](https://www.federalregister.gov/d/2023-24412) | Federal Register / Federal Trade Commission | U.S. Government work (public domain) | manual | — |
| [Computer-Security Incident Notification Requirements for Banking Organizations and Their Bank Service Providers (final rule, 23 Nov 2021)](https://www.federalregister.gov/d/2021-25510) | Federal Register / OCC | U.S. Government work (public domain) | manual | — |
| [Regulatory Capital Rule: Category I and II Banking Organizations, Banking Organizations With Significant Trading Activity (proposed rule, 27 Mar 2026)](https://www.federalregister.gov/d/2026-05959) | Federal Register / OCC | U.S. Government work (public domain) | manual | — |
| [Regulatory Capital Rule: Modifications to the Enhanced Supplementary Leverage Ratio Standards (final rule, 1 Dec 2025)](https://www.federalregister.gov/d/2025-21626) | Federal Register / OCC | U.S. Government work (public domain) | manual | — |
| [Rescission of Principles for Climate-Related Financial Risk Management for Large Financial Institutions (18 Nov 2025)](https://www.federalregister.gov/d/2025-20213) | Federal Register / OCC | U.S. Government work (public domain) | manual | — |
| [Cybersecurity Risk Management, Strategy, Governance, and Incident Disclosure (final rule, 4 Aug 2023)](https://www.federalregister.gov/d/2023-16194) | Federal Register / U.S. Securities and Exchange Commission | U.S. Government work (public domain) | manual | — |
| [Regulation S-P: Privacy of Consumer Financial Information and Safeguarding Customer Information (final rule, 3 Jun 2024)](https://www.federalregister.gov/d/2024-11116) | Federal Register / U.S. Securities and Exchange Commission | U.S. Government work (public domain) | manual | — |
| [Regulation Systems Compliance and Integrity (final rule, 5 Dec 2014)](https://www.federalregister.gov/d/2014-27767) | Federal Register / U.S. Securities and Exchange Commission | U.S. Government work (public domain) | manual | — |
| [Shortening the Securities Transaction Settlement Cycle (final rule, 6 Mar 2023)](https://www.federalregister.gov/d/2023-03566) | Federal Register / U.S. Securities and Exchange Commission | U.S. Government work (public domain) | manual | — |
| [Withdrawal of Proposed Regulatory Actions (17 Jun 2025)](https://www.federalregister.gov/d/2025-11110) | Federal Register / U.S. Securities and Exchange Commission | U.S. Government work (public domain) | manual | — |
| [FRED Economic Data](https://fred.stlouisfed.org/) | Federal Reserve Bank of St. Louis | FRED terms of use (series-specific) | api_key_required | Keyless CSV download was refused (HTTP 403) from the authoring environment on 2026-12-20; not ingested. |
| [Federal Reserve Financial Services](https://www.frbservices.org/) | Federal Reserve Banks | Facts summarised; no content reproduced | manual | — |
| [The Federal Reserve Discount Window](https://www.frbdiscountwindow.org/) | Federal Reserve Banks | U.S. Government work (public domain) | manual | — |
| [Interagency Paper on Sound Practices to Strengthen the Resilience of the U.S. Financial System (April 2003)](https://www.sec.gov/news/studies/34-47638.htm) | Federal Reserve Board, OCC and SEC | U.S. Government work (public domain) | manual | — |
| [FedNow Service](https://www.frbservices.org/financial-services/fednow) | Federal Reserve Financial Services | U.S. Government work (public domain) | manual | — |
| [Near Failure of Long-Term Capital Management](https://www.federalreservehistory.org/essays/ltcm-near-failure) | Federal Reserve History (Federal Reserve System) | Federal Reserve History terms of use | manual | — |
| [The Great Recession and Its Aftermath](https://www.federalreservehistory.org/essays/great-recession-of-200709) | Federal Reserve History (Federal Reserve System) | Federal Reserve History terms of use | manual | — |
| [Federal Trade Commission](https://www.ftc.gov/) | Federal Trade Commission | U.S. Government work (public domain) | manual | — |
| [Financial Crimes Enforcement Network](https://www.fincen.gov/) | Financial Crimes Enforcement Network | U.S. Government work (public domain) | manual | — |
| [USA PATRIOT Act](https://www.fincen.gov/resources/statutes-regulations/usa-patriot-act) | Financial Crimes Enforcement Network | U.S. Government work (public domain) | manual | — |
| [The Financial Crisis Inquiry Report (January 2011)](https://www.govinfo.gov/app/details/GPO-FCIC) | Financial Crisis Inquiry Commission (via GovInfo) | U.S. Government work (public domain) | manual | — |
| [FS-ISAC](https://www.fsisac.com/) | Financial Services Information Sharing and Analysis Center | Copyrighted (summarised only) | manual | — |
| [Financial Stability Board](https://www.fsb.org/) | Financial Stability Board | FSB terms of use | manual | — |
| [Key Attributes of Effective Resolution Regimes for Financial Institutions](https://www.fsb.org/work-of-the-fsb/market-and-institutional-resilience/post-2008-financial-crisis-reforms/effective-resolution-regimes-and-policies/key-attributes-of-effective-resolution-regimes-for-financial-institutions/) | Financial Stability Board | FSB terms of use | manual | — |
| [FSOC 2023 Annual Report (including Box H - ION Case Study)](https://home.treasury.gov/system/files/261/FSOC2023AnnualReport.pdf) | Financial Stability Oversight Council | U.S. Government work (public domain) | manual | — |
| [FSOC 2024 Annual Report](https://home.treasury.gov/system/files/261/FSOC2024AnnualReport.pdf) | Financial Stability Oversight Council | U.S. Government work (public domain) | manual | — |
| [FSOC Annual Report](https://home.treasury.gov/policy-issues/financial-markets-financial-institutions-and-fiscal-service/fsoc/studies-and-reports/annual-reports) | Financial Stability Oversight Council | U.S. Government work (public domain) | manual | — |
| [Freddie Mac](https://www.freddiemac.com/) | Freddie Mac | Facts summarised; no content reproduced | manual | — |
| [Ginnie Mae](https://www.ginniemae.gov/) | Government National Mortgage Association | U.S. Government work (public domain) | manual | — |
| [Ginnie Mae](https://www.ginniemae.gov/) | Government National Mortgage Association | U.S. Government work (public domain) | manual | — |
| [International Association of Insurance Supervisors](https://www.iais.org/) | IAIS | IAIS terms of use | manual | — |
| [Independent Community Bankers of America](https://www.icba.org/) | ICBA | Facts summarised; no content reproduced | manual | — |
| [International Organization of Securities Commissions](https://www.iosco.org/) | IOSCO | Facts summarised; no content reproduced | manual | — |
| [ISO 20022 financial services messaging](https://www.iso20022.org/) | ISO | Copyrighted standard (summarised only) | manual | — |
| [ISO 22301](https://www.iso.org/standard/75106.html) | ISO | Copyrighted standard (summarised only) | manual | — |
| [ISO/IEC 27001](https://www.iso.org/standard/27001) | ISO/IEC | Copyrighted standard (summarised only) | manual | — |
| [Recent Disruptions and Potential Reforms in the U.S. Treasury Market - A Staff Progress Report (November 2021)](https://home.treasury.gov/system/files/136/IAWG-Treasury-Report.pdf) | Inter-Agency Working Group on Treasury Market Surveillance (Treasury, Federal Reserve Board, FRBNY, SEC, CFTC) | U.S. Government work (public domain) | manual | — |
| [ICE Clear Credit](https://www.ice.com/clear-credit) | Intercontinental Exchange, Inc. | Facts summarised; no content reproduced | manual | — |
| [Intercontinental Exchange](https://www.ice.com/) | Intercontinental Exchange, Inc. | Facts summarised; no content reproduced | manual | — |
| [New York Stock Exchange](https://www.nyse.com/) | Intercontinental Exchange, Inc. | Facts summarised; no content reproduced | manual | — |
| [International Monetary Fund](https://www.imf.org/) | International Monetary Fund | IMF terms of use | manual | — |
| [Limit Up-Limit Down Plan](https://www.luldplan.com/) | LULD Plan Participants | Plan website terms of use | manual | — |
| [Congress.gov](https://www.congress.gov/) | Library of Congress | U.S. Government work (public domain) | manual | — |
| [Mastercard](https://www.mastercard.com/) | Mastercard Incorporated | Facts summarised; no content reproduced | manual | — |
| [us-atlas (U.S. Census Bureau cartographic boundary files, pre-built TopoJSON)](https://github.com/topojson/us-atlas) | Mike Bostock / U.S. Census Bureau | ISC (data public domain) | bulk_download | — |
| [Municipal Securities Rulemaking Board](https://www.msrb.org/) | Municipal Securities Rulemaking Board | Publisher terms of use | manual | — |
| [National Association of Insurance Commissioners](https://content.naic.org/) | NAIC | NAIC terms of use | manual | — |
| [National Conference of Insurance Guaranty Funds](https://www.ncigf.org/) | NCIGF | NCIGF terms of use | manual | — |
| [National Organization of Life and Health Insurance Guaranty Associations](https://www.nolhga.com/) | NOLHGA | NOLHGA terms of use | manual | — |
| [New York State Department of Financial Services](https://www.dfs.ny.gov/) | NYDFS | New York State government work | manual | — |
| [Nacha (ACH Network rules and statistics)](https://www.nacha.org/) | Nacha | Nacha terms of use | manual | — |
| [Nasdaq](https://www.nasdaq.com/) | Nasdaq, Inc. | Facts summarised; no content reproduced | manual | — |
| [National Credit Union Administration data](https://ncua.gov/analysis/credit-union-corporate-call-report-data) | National Credit Union Administration | U.S. Government work (public domain) | manual | — |
| [Share Insurance Coverage](https://www.ncua.gov/consumers/share-insurance-coverage) | National Credit Union Administration | U.S. Government work (public domain) | manual | — |
| [AI Risk Management Framework](https://www.nist.gov/itl/ai-risk-management-framework) | National Institute of Standards and Technology | U.S. Government work (public domain) | manual | — |
| [Cybersecurity Framework 2.0](https://www.nist.gov/cyberframework) | National Institute of Standards and Technology | U.S. Government work (public domain) | manual | — |
| [FIPS 140-3, Security Requirements for Cryptographic Modules](https://csrc.nist.gov/pubs/fips/140-3/final) | National Institute of Standards and Technology | U.S. Government work (public domain) | manual | — |
| [FIPS 203, Module-Lattice-Based Key-Encapsulation Mechanism Standard](https://csrc.nist.gov/pubs/fips/203/final) | National Institute of Standards and Technology | U.S. Government work (public domain) | manual | Published August 13, 2024 together with FIPS 204 and FIPS 205. |
| [NIST Privacy Framework](https://www.nist.gov/privacy-framework) | National Institute of Standards and Technology | U.S. Government work (public domain) | manual | — |
| [NIST Time and Frequency Division - time services](https://www.nist.gov/pml/time-and-frequency-division/time-services) | National Institute of Standards and Technology | U.S. Government work (public domain) | manual | — |
| [Post-Quantum Cryptography](https://csrc.nist.gov/projects/post-quantum-cryptography) | National Institute of Standards and Technology | U.S. Government work (public domain) | manual | — |
| [SP 800-161 Rev. 1, Cybersecurity Supply Chain Risk Management Practices for Systems and Organizations](https://csrc.nist.gov/pubs/sp/800/161/r1/upd1/final) | National Institute of Standards and Technology | U.S. Government work (public domain) | manual | — |
| [SP 800-207, Zero Trust Architecture](https://csrc.nist.gov/pubs/sp/800/207/final) | National Institute of Standards and Technology | U.S. Government work (public domain) | manual | — |
| [SP 800-218, Secure Software Development Framework (SSDF) Version 1.1](https://csrc.nist.gov/pubs/sp/800/218/final) | National Institute of Standards and Technology | U.S. Government work (public domain) | manual | — |
| [SP 800-30 Rev. 1, Guide for Conducting Risk Assessments](https://csrc.nist.gov/pubs/sp/800/30/r1/final) | National Institute of Standards and Technology | U.S. Government work (public domain) | manual | — |
| [SP 800-34 Rev. 1, Contingency Planning Guide for Federal Information Systems](https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final) | National Institute of Standards and Technology | U.S. Government work (public domain) | manual | — |
| [SP 800-40 Rev. 4, Guide to Enterprise Patch Management Planning](https://csrc.nist.gov/pubs/sp/800/40/r4/final) | National Institute of Standards and Technology | U.S. Government work (public domain) | manual | — |
| [SP 800-53 Rev. 5, Security and Privacy Controls](https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final) | National Institute of Standards and Technology | U.S. Government work (public domain) | manual | — |
| [SP 800-57 Part 1 Rev. 5, Recommendation for Key Management](https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final) | National Institute of Standards and Technology | U.S. Government work (public domain) | manual | — |
| [SP 800-61 Rev. 3, Incident Response Recommendations](https://csrc.nist.gov/pubs/sp/800/61/r3/final) | National Institute of Standards and Technology | U.S. Government work (public domain) | manual | — |
| [SP 800-63, Digital Identity Guidelines](https://pages.nist.gov/800-63-4/) | National Institute of Standards and Technology | U.S. Government work (public domain) | manual | — |
| [SP 800-86, Guide to Integrating Forensic Techniques into Incident Response](https://csrc.nist.gov/pubs/sp/800/86/final) | National Institute of Standards and Technology | U.S. Government work (public domain) | manual | — |
| [SP 800-92, Guide to Computer Security Log Management](https://csrc.nist.gov/pubs/sp/800/92/final) | National Institute of Standards and Technology | U.S. Government work (public domain) | manual | — |
| [The NIST Cybersecurity Framework (CSF) 2.0 (NIST CSWP 29)](https://nvlpubs.nist.gov/nistpubs/CSWP/NIST.CSWP.29.pdf) | National Institute of Standards and Technology | U.S. Government work (public domain) | manual | — |
| [Weather safety](https://www.weather.gov/safety) | National Weather Service | U.S. Government work (public domain) | manual | — |
| [DFS Cybersecurity Resource Center](https://www.dfs.ny.gov/industry_guidance/cybersecurity) | New York State Department of Financial Services | New York State government work | manual | — |
| [OWASP API Security Project](https://owasp.org/API-Security/) | OWASP Foundation | CC BY-SA 4.0 | manual | — |
| [Office of Financial Research](https://www.financialresearch.gov/) | Office of Financial Research | U.S. Government work (public domain) | manual | — |
| [OCC Bulletin 2026-50, GENIUS Act Regulations: Final Rule](https://www.occ.gov/news-issuances/bulletins/2026/bulletin-2026-50.html) | Office of the Comptroller of the Currency | U.S. Government work (public domain) | manual | — |
| [OCC News Release 2020-101 - OCC Assesses $80 Million Civil Money Penalty Against Capital One](https://www.occ.gov/news-issuances/news-releases/2020/nr-occ-2020-101.html) | Office of the Comptroller of the Currency | U.S. Government work (public domain) | manual | — |
| [Office of the Comptroller of the Currency](https://www.occ.gov/) | Office of the Comptroller of the Currency | U.S. Government work (public domain) | manual | — |
| [12 CFR Part 1005, Electronic Fund Transfers (Regulation E)](https://www.ecfr.gov/current/title-12/chapter-X/part-1005) | Office of the Federal Register | U.S. Government work (public domain) | manual | — |
| [12 CFR Part 208 Subpart C, Bank Security Procedures (Bank Protection Act implementation, Federal Reserve)](https://www.ecfr.gov/current/title-12/chapter-II/subchapter-A/part-208/subpart-C) | Office of the Federal Register | U.S. Government work (public domain) | manual | — |
| [12 CFR Part 225 Subpart N (computer-security incident notification, Federal Reserve)](https://www.ecfr.gov/current/title-12/chapter-II/subchapter-A/part-225/subpart-N) | Office of the Federal Register | U.S. Government work (public domain) | manual | — |
| [16 CFR Part 314, Standards for Safeguarding Customer Information](https://www.ecfr.gov/current/title-16/chapter-I/subchapter-C/part-314) | Office of the Federal Register | U.S. Government work (public domain) | manual | — |
| [Electronic Code of Federal Regulations](https://www.ecfr.gov/) | Office of the Federal Register | U.S. Government work (public domain) | manual | — |
| [Executive Order 14178, Strengthening American Leadership in Digital Financial Technology](https://www.federalregister.gov/documents/2025/01/31/2025-02123/strengthening-american-leadership-in-digital-financial-technology) | Office of the Federal Register | U.S. Government work (public domain) | manual | Signed January 23, 2025; published January 31, 2025. |
| [Federal Register](https://www.federalregister.gov/) | Office of the Federal Register | U.S. Government work (public domain) | manual | — |
| [23 NYCRR Part 500, Cybersecurity Requirements for Financial Services Companies](https://www.ecfr.gov/current/title-23/chapter-I/subchapter-A/part-500) | Office of the Federal Register (eCFR mirror of New York regulation) | New York State government work | manual | — |
| [OpenAlex](https://openalex.org/) | OurResearch | CC0 | api | Keyless requests share a small daily budget per IP address; set OPENALEX_API_KEY for reliable use. |
| [PCI Security Standards Council](https://www.pcisecuritystandards.org/) | PCI SSC | Copyrighted standard (summarised only) | manual | — |
| [Just published: PCI DSS v4.0.1](https://blog.pcisecuritystandards.org/just-published-pci-dss-v4-0-1) | PCI Security Standards Council | Copyrighted (summarised only) | manual | — |
| [EUR-Lex](https://eur-lex.europa.eu/) | Publications Office of the European Union | EUR-Lex reuse policy | manual | — |
| [Regulation (EU) 2022/2554 on digital operational resilience for the financial sector (DORA)](https://eur-lex.europa.eu/eli/reg/2022/2554/oj) | Publications Office of the European Union | EUR-Lex reuse policy | manual | — |
| [RFC 7489, Domain-based Message Authentication, Reporting, and Conformance (DMARC)](https://www.rfc-editor.org/rfc/rfc7489) | RFC Editor (IETF) | IETF Trust legal provisions | manual | — |
| Organizations' own public websites | Respective organizations | Facts summarised; no content reproduced | manual | Name, website, headquarters country and broad services as publicly described by each organization. |
| [Securities Industry and Financial Markets Association](https://www.sifma.org/) | SIFMA | Facts summarised; no content reproduced | manual | — |
| [Securities Investor Protection Corporation](https://www.sipc.org/) | Securities Investor Protection Corporation | Publisher terms of use | manual | — |
| [What SIPC Protects](https://www.sipc.org/for-investors/what-sipc-protects) | Securities Investor Protection Corporation | SIPC terms of use | manual | — |
| [Sheltered Harbor](https://shelteredharbor.org/) | Sheltered Harbor | Copyrighted (summarised only) | manual | — |
| [Swift](https://www.swift.com/) | Swift | Swift terms of use | manual | — |
| [RTP network](https://www.theclearinghouse.org/payment-systems/rtp) | The Clearing House | The Clearing House terms of use | manual | — |
| [The Clearing House](https://www.theclearinghouse.org/) | The Clearing House | Facts summarised; no content reproduced | manual | — |
| [MITRE ATT&CK (defensive knowledge base)](https://attack.mitre.org/) | The MITRE Corporation | MITRE ATT&CK terms of use | manual | — |
| [The Options Clearing Corporation](https://www.theocc.com/) | The Options Clearing Corporation | Facts summarised; no content reproduced | manual | — |
| [Current Employment Statistics](https://www.bls.gov/ces/) | U.S. Bureau of Labor Statistics | U.S. Government work (public domain) | api | BLS Public Data API v1 (no key; 10-year window, 25 queries per day). |
| [County Business Patterns](https://www.census.gov/programs-surveys/cbp.html) | U.S. Census Bureau | U.S. Government work (public domain) | bulk_download | State and U.S. complete files downloaded from www2.census.gov/programs-surveys/cbp/datasets/. |
| [North American Industry Classification System (2022)](https://www.census.gov/naics/) | U.S. Census Bureau | U.S. Government work (public domain) | manual | — |
| [CFTC Staff Statement on ION and the Impact to the Derivatives Markets (2 February 2023)](https://www.cftc.gov/PressRoom/SpeechesTestimony/cftcstatement020223) | U.S. Commodity Futures Trading Commission | U.S. Government work (public domain) | manual | — |
| [Findings Regarding the Market Events of May 6, 2010 (report of the staffs of the CFTC and SEC)](https://www.sec.gov/news/studies/2010/marketevents-report.pdf) | U.S. Commodity Futures Trading Commission and U.S. Securities and Exchange Commission | U.S. Government work (public domain) | manual | — |
| [North Korean Regime-Backed Programmer Charged With Conspiracy to Conduct Multiple Cyber Attacks and Intrusions](https://www.justice.gov/archives/opa/pr/north-korean-regime-backed-programmer-charged-conspiracy-conduct-multiple-cyber-attacks-and) | U.S. Department of Justice | U.S. Government work (public domain) | manual | — |
| [Seven Iranians Working for Islamic Revolutionary Guard Corps-Affiliated Entities Charged for Conducting Coordinated Campaign of Cyber Attacks Against U.S. Financial Sector](https://www.justice.gov/opa/pr/seven-iranians-working-islamic-revolutionary-guard-corps-affiliated-entities-charged) | U.S. Department of Justice | U.S. Government work (public domain) | manual | — |
| [FSOC designations (nonbank financial companies and financial market utilities)](https://home.treasury.gov/policy-issues/financial-markets-financial-institutions-and-fiscal-service/fsoc/designations) | U.S. Department of the Treasury | U.S. Government work (public domain) | manual | — |
| [Financial Stability Oversight Council](https://home.treasury.gov/policy-issues/financial-markets-financial-institutions-and-fiscal-service/fsoc) | U.S. Department of the Treasury | U.S. Government work (public domain) | manual | — |
| [Managing Artificial Intelligence-Specific Cybersecurity Risks in the Financial Services Sector](https://home.treasury.gov/news/press-releases/jy2212) | U.S. Department of the Treasury | U.S. Government work (public domain) | manual | — |
| [Office of Cybersecurity and Critical Infrastructure Protection (OCCIP), Office of Financial Institutions](https://home.treasury.gov/about/offices/domestic-finance/financial-institutions) | U.S. Department of the Treasury | U.S. Government work (public domain) | manual | — |
| [Office of Financial Institutions (including the Office of Cybersecurity and Critical Infrastructure Protection)](https://home.treasury.gov/about/offices/domestic-finance/financial-institutions) | U.S. Department of the Treasury | U.S. Government work (public domain) | manual | Verified 2026-12-20. The previous treasury-ocip URL returned HTTP 404 on that date; sources.yaml now points here. |
| [Office of Foreign Assets Control (OFAC)](https://ofac.treasury.gov/) | U.S. Department of the Treasury | U.S. Government work (public domain) | manual | — |
| [The Financial Services Sector's Adoption of Cloud Services (2023)](https://home.treasury.gov/news/press-releases/jy1252) | U.S. Department of the Treasury | U.S. Government work (public domain) | manual | — |
| [U.S. Department of the Treasury](https://home.treasury.gov/) | U.S. Department of the Treasury | U.S. Government work (public domain) | manual | — |
| [Fiscal Data (Debt to the Penny; Average Interest Rates on U.S. Treasury Securities)](https://fiscaldata.treasury.gov/api-documentation/) | U.S. Department of the Treasury, Bureau of the Fiscal Service | U.S. Government work (public domain) | api | Keyless REST API at api.fiscaldata.treasury.gov. |
| [TreasuryDirect](https://www.treasurydirect.gov/) | U.S. Department of the Treasury, Bureau of the Fiscal Service | U.S. Government work (public domain) | manual | — |
| [GAO-03-251 Potential Terrorist Attacks - Additional Actions Needed to Better Prepare Critical Financial Market Participants](https://www.gao.gov/products/gao-03-251) | U.S. Government Accountability Office | U.S. Government work (public domain) | manual | — |
| [GAO-18-559 Data Protection - Actions Taken by Equifax and Federal Agencies in Response to the 2017 Breach](https://www.gao.gov/products/gao-18-559) | U.S. Government Accountability Office | U.S. Government work (public domain) | manual | — |
| [Public Law 119-27 (S. 1582), GENIUS Act](https://www.govinfo.gov/app/details/PLAW-119publ27) | U.S. Government Publishing Office | U.S. Government work (public domain) | manual | — |
| [EDGAR](https://www.sec.gov/edgar) | U.S. Securities and Exchange Commission | U.S. Government work (public domain) | api | — |
| [SEC press release 2013-158 - Regulators Issue Joint Staff Review of Firms' Business Continuity and Disaster Recovery Planning](https://www.sec.gov/newsroom/press-releases/2013-158) | U.S. Securities and Exchange Commission | U.S. Government work (public domain) | manual | — |
| [SEC press release 2013-222 - SEC Charges Knight Capital With Violations of Market Access Rule](https://www.sec.gov/news/press-release/2013-222) | U.S. Securities and Exchange Commission | U.S. Government work (public domain) | manual | — |
| [SEC press release 2022-70 - SEC Charges Archegos and its Founder with Massive Market Manipulation Scheme](https://www.sec.gov/newsroom/press-releases/2022-70) | U.S. Securities and Exchange Commission | U.S. Government work (public domain) | manual | — |
| [U.S. Securities and Exchange Commission](https://www.sec.gov/) | U.S. Securities and Exchange Commission | U.S. Government work (public domain) | manual | — |
| [Stock market circuit breakers](https://www.investor.gov/introduction-investing/investing-basics/glossary/stock-market-circuit-breakers) | U.S. Securities and Exchange Commission (Investor.gov) | U.S. Government work (public domain) | manual | — |
| [Visa](https://www.visa.com/) | Visa Inc. | Facts summarised; no content reproduced | manual | — |
