# Seed content format (Financial Services Intelligence Atlas, Sector 09)

Each file in this directory is YAML with this shape:

```yaml
table: <table name>            # see list below
sources:                       # OPTIONAL extra sources not already in ../sources.yaml
  - {slug: some-slug, name: "...", publisher: "...", url: "https://...", license: "...", access_method: manual}
items:
  - slug: kebab-case-unique-within-table
    name: Display name
    category: Grouping label used for filters
    summary: One or two plain-language sentences a beginner can follow.
    details:                   # ordered mapping; values are a string or a list of strings
      some_field: text
      other_field: [item, item]
    sources: [source-slug, ...]          # at least one; slugs from ../sources.yaml or this file's `sources`
    related: ["control:multi-factor-authentication", "GUIDED_BY regulation:nist-csf-2"]
    last_verified: 2026-12-20
    # plus table-specific top-level fields listed below
```

`related` entries are knowledge-graph keys `<prefix>:<slug>`, optionally preceded by a relationship
type (default `RELATED_TO`). Allowed types: BELONGS_TO, CLASSIFIED_AS, USED_IN, PRODUCES_CATEGORY,
DEPENDS_ON_CATEGORY, SUPPLIES_CATEGORY, RELATED_TO, REGULATED_BY, GUIDED_BY, PROTECTED_BY,
MITIGATED_BY, ASSOCIATED_WITH, REPORTED_BY, STUDIED_IN, DOCUMENTED_IN, LOCATED_IN_REGION.

Key prefixes: `technology:` `threat:` `control:` `safeguard:` `guidance:` `institution:` `regulation:`
`incident:` `instrument:` `class:` `industry:<naics code>` `category:` (ecosystem category)
`org:` `sector:` `dependency:` `course:` `segment:` `simulation:` `source:` (a source key only resolves if the source is cited by some record).
A key that points at a slug that does not exist is reported by the loader and dropped; the test suite
requires zero dangling keys, so only use slugs listed in `INVENTORY.md`.

## Tables and their fields

| table | file | prefix | top-level extras | `details` keys (in order) |
|---|---|---|---|---|
| segments | segments.yaml | segment | naics[] (codes), component_number (1-9) | what_it_is, why_it_matters, major_functions[], value_chain[], key_institution_types[], trends[], risks_and_resilience, sections[] (optional extra `Heading :: paragraph` strings) |
| instrument_classes | instrument_classes.yaml | class | — | what_it_is, examples[] |
| financial_instruments | instruments.yaml | instrument | synonyms[], classes[] (class slugs), cfi_category (ISO 10962 category letter, e.g. E, D, C, O, F, S, J) | what_it_is, how_it_works, who_uses_it[], economic_role, key_risks[], how_risks_are_managed[], trading_clearing_settlement, regulatory_oversight[], segments[] (segment slugs), industries[] (NAICS codes) |
| critical_dependencies | dependencies.yaml | dependency | — | what_it_is, role_in_financial_sector, providing_sectors[], dependent_functions[], resilience_considerations |
| institution_types | institution_types.yaml | institution | — | purpose, economic_role, core_services[], primary_regulators[], key_systems[], workforce_roles[], critical_functions[], risk_considerations, resilience_practices[], cybersecurity_requirements[], regulations[] (regulation slugs) |
| organizations | organizations.yaml | org | website, hq_country, org_type, parent (org slug) | role_in_sector, industry_categories[], services[], educational_resources[] |
| industry_categories | ecosystem.yaml | category | crosswalk[] ({system, code, title, note}) | role, examples[], relationship_to_naics_52 |
| technologies | technologies.yaml | technology | — | layer (enterprise_it / payments / markets / cross), what_it_does, why_it_matters, role_in_finance, related_systems[], resilience_considerations, defensive_practices[], standards_and_resources[] |
| threat_categories | threats.yaml | threat | — | business_consequences[], defensive_principles[], prevention[], detection[], incident_response[], recovery[], workforce_education[], guidance[] |
| security_controls | controls.yaml | control | — | csf_function (Govern/Identify/Protect/Detect/Respond/Recover), objective, threats_addressed[] (threat slugs), description, implementation_considerations[], roles[], evidence[], verification[], standards[], limitations, availability_note |
| prudential_safeguards | safeguards.yaml | safeguard | — | what_it_is, why_it_matters, key_elements[], common_pitfalls[], related_requirements[] |
| guidance_topics | guidance.yaml | guidance | module (physical-security / business-continuity / resilience) | principles[], checklist[], training_points[] |
| regulatory_documents | regulations.yaml | regulation | issuing_authority, jurisdiction, doc_type (law / regulation / proposed_rule / voluntary_standard / guidance / program / supervisory_framework), publication_date, revision_date, effective_date, legal_status, official_url, versions[] ({label, date, change_summary}) | scope, applicability, relevant_controls[] |
| incidents | incidents.yaml | incident | date, incident_category (cyber / operational / market / financial_stability / fraud / physical), investigation_status, official_url, lessons[] ({lesson, kind: resilience_lesson / defensive_recommendation, evidence_status: verified / preliminary / unverified}) | documented_facts[], consequences, findings[], unknowns[], remediation |
| learning_courses | courses.yaml | course | level (beginner / intermediate / advanced), modules[] ({slug, title, body[] paragraphs, key_terms[] ({term, definition}), see_also[] (app routes)}), quiz[] ({q, options[], answer (0-based index), explain}) | objectives[], further_reading[] |
| assessment_templates | assessment_templates.yaml | assessment | — | scale[], domains[] (see file) |

Dates are ISO `YYYY-MM-DD` (or `YYYY` when only the year is certain); use `null` when unknown.
Never invent statistics, citations, identifiers or URLs. Omit what you cannot support. No information
about specific real institutions' systems, vulnerabilities, security posture, locations of branches,
data centres or vaults. Defensive and educational only: no attack, fraud or evasion procedures.
