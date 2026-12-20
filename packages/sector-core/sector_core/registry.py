"""Registry describing each content table: its model, knowledge-graph prefix/type and public route.

A new sector reuses this registry unchanged; a new *kind* of content is one entry here plus one YAML file.
"""
from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any

from . import models as m


@dataclass(frozen=True)
class ContentType:
    table: str
    model: type
    prefix: str
    node_type: str          # knowledge-graph entity type
    label: str              # human label (singular)
    route: str              # public route template, {slug} substituted
    columns: tuple[str, ...] = ()        # top-level YAML fields stored as real columns
    extras: tuple[str, ...] = ()         # top-level YAML fields stored in `extra`
    children: tuple[str, ...] = field(default=())  # nested collections handled by the loader

    def route_for(self, record: Any) -> str:
        if self.table == "guidance_topics":
            base = {"physical-security": "/physical-security", "business-continuity": "/business-continuity", "resilience": "/resilience"}
            return f"{base.get(record.module, '/resilience')}/{record.slug}"
        if self.table == "technologies" and (record.category or "") == "Emerging technologies":
            return f"/emerging-tech/{record.slug}"
        return self.route.format(slug=record.slug)


CONTENT_TYPES: dict[str, ContentType] = {c.table: c for c in [
    ContentType("technologies", m.Technology, "technology", "Technology", "Technology", "/technology/{slug}"),
    ContentType("threat_categories", m.ThreatCategory, "threat", "ThreatCategory", "Threat category", "/cyber/{slug}"),
    ContentType("security_controls", m.SecurityControl, "control", "SecurityControl", "Security control", "/cyber-defense/{slug}"),
    ContentType("prudential_safeguards", m.PrudentialSafeguard, "safeguard", "PrudentialSafeguard", "Stability safeguard", "/safeguards/{slug}"),
    ContentType("guidance_topics", m.GuidanceTopic, "guidance", "GuidanceTopic", "Guidance topic", "/resilience/{slug}", columns=("module",)),
    ContentType("institution_types", m.InstitutionType, "institution", "InstitutionType", "Institution type", "/institutions/{slug}"),
    ContentType("regulatory_documents", m.RegulatoryDocument, "regulation", "Regulation", "Regulation or standard", "/regulations/{slug}",
                columns=("issuing_authority", "jurisdiction", "doc_type", "publication_date", "revision_date", "effective_date", "legal_status", "official_url"),
                children=("versions",)),
    ContentType("incidents", m.Incident, "incident", "Incident", "Incident", "/incidents/{slug}",
                columns=("date", "incident_category", "investigation_status", "official_url"), children=("lessons",)),
    ContentType("instrument_classes", m.InstrumentClass, "class", "InstrumentClass", "Instrument class", "/instruments?class={slug}"),
    ContentType("financial_instruments", m.FinancialInstrument, "instrument", "FinancialInstrument", "Financial instrument", "/instruments/{slug}",
                columns=("synonyms", "classes", "cfi_category")),
    ContentType("critical_dependencies", m.CriticalDependency, "dependency", "CriticalDependency", "Critical dependency", "/dependencies/{slug}"),
    ContentType("segments", m.Segment, "segment", "SectorComponent", "Sector component", "/segments/{slug}", extras=("naics", "component_number")),
    ContentType("organizations", m.Organization, "org", "Organization", "Organization", "/organizations/{slug}",
                columns=("website", "hq_country", "org_type"), extras=("parent",)),
    ContentType("industry_categories", m.IndustryCategory, "category", "Industry", "Ecosystem category", "/ecosystem/{slug}", children=("crosswalk",)),
    ContentType("learning_courses", m.LearningCourse, "course", "LearningModule", "Course", "/academy/{slug}",
                columns=("level",), children=("modules", "quiz")),
    ContentType("simulation_models", m.SimulationModel, "simulation", "SimulationModel", "Simulation model", "/simulation?model={slug}"),
    ContentType("assessment_templates", m.AssessmentTemplate, "assessment", "LearningModule", "Assessment template", "/assessment"),
]}

PREFIX_TO_TYPE: dict[str, ContentType] = {c.prefix: c for c in CONTENT_TYPES.values()}

REL_TYPES = (
    "BELONGS_TO", "CLASSIFIED_AS", "USED_IN", "PRODUCES_CATEGORY", "DEPENDS_ON_CATEGORY", "SUPPLIES_CATEGORY",
    "RELATED_TO", "REGULATED_BY", "GUIDED_BY", "PROTECTED_BY", "MITIGATED_BY", "ASSOCIATED_WITH", "REPORTED_BY",
    "STUDIED_IN", "DOCUMENTED_IN", "LOCATED_IN_REGION",
)

ENTITY_TYPES = (
    "CriticalInfrastructureSector", "Industry", "SectorComponent", "FinancialInstrument", "InstrumentClass",
    "CriticalDependency", "InstitutionType", "Organization", "Technology", "GeographicRegion", "EconomicIndicator",
    "Dataset", "Regulation", "Standard", "ThreatCategory", "SecurityControl", "PrudentialSafeguard", "GuidanceTopic",
    "Incident", "ResearchPaper", "LearningModule", "SimulationModel", "Source", "Observation",
)


def parse_related(entry: str) -> tuple[str, str]:
    """'GUIDED_BY regulation:nist-csf-2' -> ('GUIDED_BY', 'regulation:nist-csf-2')."""
    parts = entry.strip().split(None, 1)
    if len(parts) == 2 and parts[0] in REL_TYPES:
        return parts[0], parts[1].strip()
    return "RELATED_TO", entry.strip()
