# Canonical slug inventory

Every `related` key, `regulations[]`, `threats_addressed[]`, `segments[]`, `classes[]` and `parent`
must use a slug from this list. Authors of a table must create **exactly** the slugs listed for that
table (more may be added only by updating this file). Use `industry:<code>` only for the NAICS codes listed.

## segment: (segments.yaml) — the nine financial sector components, in component_number order
1 depository-institutions · 2 credit-unions · 3 insurance · 4 capital-markets · 5 investment-management ·
6 payment-systems · 7 financial-market-utilities · 8 consumer-commercial-credit · 9 housing-finance

## class: (instrument_classes.yaml)
deposits-cash, loans-credit, fixed-income, equities, derivatives, securitized-products, pooled-funds,
insurance-products, payment-instruments, digital-assets

## instrument: (instruments.yaml)
demand-deposit, savings-deposit, certificate-of-deposit, residential-mortgage, commercial-real-estate-loan,
commercial-industrial-loan, credit-card-credit, auto-loan, student-loan, syndicated-loan, federal-funds,
treasury-bill, treasury-note-bond, tips, municipal-bond, corporate-bond, commercial-paper,
repurchase-agreement, agency-mbs, asset-backed-security, collateralized-loan-obligation, common-stock,
preferred-stock, mutual-fund, exchange-traded-fund, money-market-fund, interest-rate-swap,
credit-default-swap, futures-contract, options-contract, fx-forward-swap, life-insurance-policy, annuity,
property-casualty-policy, reinsurance-contract, catastrophe-bond, ach-payment, wire-transfer,
payment-card, check, instant-payment, stablecoin

## dependency: (dependencies.yaml)
electric-power, telecommunications, data-centers, cloud-services, core-processing-providers,
market-and-reference-data, time-synchronization, payment-messaging-networks, central-bank-liquidity,
collateral, skilled-workforce, cash-logistics, identity-verification, cryptographic-infrastructure,
software-supply-chain, water-and-facilities

## institution: (institution_types.yaml)
community-bank, regional-bank, large-banking-organization, savings-institution, credit-union, life-insurer,
property-casualty-insurer, reinsurer, broker-dealer, securities-exchange, alternative-trading-system,
central-counterparty, central-securities-depository, asset-manager, payment-processor, card-network,
money-services-business, nonbank-lender, fintech-platform, government-sponsored-enterprise

## org: (organizations.yaml)
Regulators and government: federal-reserve-board, federal-reserve-banks, fdic, occ, sec, cftc, ncua, cfpb,
fincen, us-treasury, treasury-ocip, fsoc, ofr, fhfa, ffiec, finra, naic, csbs, cisa, ftc
Financial market utilities and infrastructure: the-clearing-house, cls-bank, cme-group, dtcc, dtc, nscc,
ficc, ice, ice-clear-credit, options-clearing-corporation, nacha, swift
Exchanges: nyse, nasdaq, cboe-global-markets
Industry and information sharing: fs-isac, fsscc, sheltered-harbor, sifma, aba, icba, amer-council-life-insurers (ACLI),
pci-ssc, emvco
International: bis, fsb, bcbs, cpmi, iosco, iais, imf
Housing finance: fannie-mae, freddie-mac, ginnie-mae, fhlbanks
Payment networks / companies: visa, mastercard

## category: (ecosystem.yaml)
monetary-authorities, depository-credit, nondepository-credit, credit-intermediation-support,
securities-commodities, investment-management-advice, insurance-carriers, insurance-agencies-services,
funds-trusts, payment-processing, financial-technology-vendors, real-estate-finance-services

## industry: (taxonomy.yaml, NAICS 2022) — only these codes
52, 521, 5211, 522, 5221, 52211, 52213, 52218, 5222, 52221, 52222, 52229, 5223, 52231, 52232, 52239,
523, 5231, 52315, 52316, 5232, 52321, 5239, 52391, 52394, 52399, 524, 5241, 52411, 52412, 52413, 5242,
52421, 52429, 525, 5251, 5259

## technology: (technologies.yaml)
core-banking-system, payment-hub, card-authorization-platform, ach-processing, rtgs-system,
securities-settlement-system, order-management-system, matching-engine, market-data-platform,
swift-messaging, iso-20022, online-banking-platform, mobile-banking, open-banking-apis,
fraud-detection-analytics, aml-transaction-monitoring, identity-and-access-management,
hardware-security-modules, atm-network, mainframe-platforms, cloud-infrastructure, risk-engines,
policy-administration-system, claims-management-system, regulatory-reporting-platforms
Emerging (category "Emerging technologies"): ai-machine-learning, generative-ai, instant-payments-fednow,
tokenization-dlt, cbdc-research, post-quantum-cryptography, privacy-enhancing-technologies, embedded-finance

## threat: (threats.yaml)
ransomware, business-email-compromise, ddos, account-takeover, authorized-push-payment-fraud,
insider-threat, third-party-compromise, phishing-social-engineering, banking-malware, data-breach,
synthetic-identity-deepfakes, cloud-misconfiguration, destructive-attacks, atm-and-card-fraud

## control: (controls.yaml) — 46 controls across the six NIST CSF 2.0 functions
Govern: board-cyber-oversight, cyber-risk-strategy, roles-and-accountability, cyber-policy-framework,
third-party-risk-management, supply-chain-risk-management, regulatory-compliance-management
Identify: asset-inventory, data-classification, risk-assessment, business-impact-analysis,
threat-intelligence-sharing, vulnerability-management
Protect: multi-factor-authentication, privileged-access-management, least-privilege-access,
network-segmentation, encryption-at-rest-and-in-transit, key-management, secure-software-development,
api-security, email-authentication, endpoint-protection, patch-management, secure-configuration,
cloud-security-posture, security-awareness-training, customer-authentication, payment-verification-procedures,
immutable-backups, zero-trust-architecture
Detect: security-monitoring, endpoint-detection-response, fraud-monitoring, anomaly-detection, log-management,
ddos-detection, insider-risk-monitoring
Respond: incident-response-plan, regulatory-incident-notification, crisis-communications, forensic-readiness,
tabletop-exercises
Recover: recovery-planning, data-vaulting-restoration, post-incident-review

## safeguard: (safeguards.yaml)
risk-based-capital, leverage-ratio, liquidity-coverage-ratio, net-stable-funding-ratio, stress-testing,
deposit-insurance, lender-of-last-resort, resolution-planning, central-clearing, margin-requirements,
market-circuit-breakers, settlement-finality, customer-asset-protection, insurance-risk-based-capital,
insurance-guaranty-funds, countercyclical-capital-buffer

## guidance: (guidance.yaml)
physical-security: branch-security, atm-physical-protection, data-center-physical-security,
cash-and-valuables-transport, access-control-visitor-management, workplace-violence-preparedness,
protective-design-principles, security-of-critical-staff
business-continuity: business-continuity-planning, pandemic-preparedness, severe-weather-preparedness,
alternate-sites-and-remote-work, crisis-communication-planning, contingency-funding-plans,
customer-access-during-disruptions, succession-and-key-person-planning
resilience: operational-resilience-framework, important-business-services, impact-tolerances,
third-party-concentration-risk, sector-exercises, cyber-recovery-data-vaulting, payment-system-contingency,
market-wide-disruption-coordination, climate-related-financial-risk, mapping-and-dependencies

## regulation: (regulations.yaml)
glba, ftc-safeguards-rule, bank-secrecy-act, usa-patriot-act, dodd-frank-act, sarbanes-oxley-act,
regulation-sci, sec-cybersecurity-disclosure-rule, regulation-s-p, nydfs-part-500, ffiec-it-handbook,
ffiec-cat, computer-security-incident-notification-rule, circia, nist-csf-2, pci-dss, basel-iii,
pfmi, eu-dora, regulation-e, cfpb-section-1033-rule, genius-act, fsoc-fmu-designation, interagency-tprm-guidance

## incident: (incidents.yaml)
global-financial-crisis-2008, ltcm-1998, flash-crash-2010, knight-capital-2012, operation-ababil-ddos-2012,
bangladesh-bank-heist-2016, equifax-breach-2017, capital-one-breach-2019, treasury-market-stress-2020,
archegos-2021, svb-regional-bank-stress-2023, icbc-fs-ransomware-2023, ion-markets-ransomware-2023,
crowdstrike-outage-2024, september-11-market-closure-2001, superstorm-sandy-closure-2012

## course: (courses.yaml)
intro-financial-services-sector, how-payments-work, banking-fundamentals, insurance-fundamentals,
capital-markets-fundamentals, financial-market-infrastructure, financial-stability-systemic-risk,
financial-cybersecurity-fundamentals, financial-threat-landscape, nist-csf-in-finance,
third-party-risk-in-finance, operational-resilience, fraud-prevention-fundamentals, aml-fundamentals,
financial-regulatory-landscape, incident-response-in-finance, reading-financial-statistics,
emerging-technology-in-finance, simulation-lab-guide

## sector: (built in — the 16 CISA sectors)
chemical, commercial-facilities, communications, critical-manufacturing, dams, defense-industrial-base,
emergency-services, energy, financial-services, food-and-agriculture, government-services-and-facilities,
healthcare-and-public-health, information-technology, nuclear, transportation-systems, water-and-wastewater

## simulation: (data/synthetic/simulation_models.content.yaml)
bank-run-liquidity, interbank-contagion, settlement-liquidity, processor-outage-recovery
