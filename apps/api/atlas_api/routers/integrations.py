"""Read-only integration contract for the wider Applied Insight platform.

These endpoints expose the same published, public-classified records as the public router, in stable,
documented shapes that other systems can consume without knowing this Atlas's internals:

* the unified 16-sector Critical Infrastructure Intelligence platform  -> /integrations/manifest
* the Network Dynamics Engine                                         -> /integrations/network
* MarketAnalytics360                                                  -> /integrations/observations
* the Regulatory Intelligence Knowledge Graph                         -> /integrations/regulatory-graph
* the Autonomous Cyber Defense platform                               -> /integrations/cyber-defense

Every response carries the contract version and the sector identity. Nothing private, restricted or
unpublished is ever returned (rules 3-5 in CLAUDE.md), and nothing here describes a real institution's
systems, locations or security posture. See docs/INTEGRATIONS.md.
"""
from __future__ import annotations

from datetime import date
from typing import Any

from fastapi import APIRouter, Query
from sqlalchemy import select

from atlas_analytics import observations as obs
from sector_core import models as m
from sector_core.disclosure import public_filter, scrub
from sector_core.registry import CONTENT_TYPES, ENTITY_TYPES, REL_TYPES
from sector_core.sectors import SECTOR_CONFIGS
from sector_core.settings import get_settings

from ..deps import Db

router = APIRouter(prefix="/integrations", tags=["integrations"])

CONTRACT_VERSION = "1.0.0"


def _sector() -> dict[str, Any]:
    cfg = SECTOR_CONFIGS.get(get_settings().sector) or next(iter(SECTOR_CONFIGS.values()))
    return {"slug": cfg.slug, "name": cfg.name, "number": cfg.number, "of": 16, "classification_roots": list(cfg.classification_roots)}


def _envelope(kind: str, payload: dict[str, Any]) -> dict[str, Any]:
    return {"contract": {"name": "applied-insight-sector-atlas", "version": CONTRACT_VERSION, "kind": kind},
            "sector": _sector(), "generated": date.today().isoformat(),
            "publisher": "Applied Insight", "visibility": "published-public-only", **payload}


@router.get("/manifest")
def manifest(db: Db) -> dict:
    """What this sector Atlas offers, so a unified platform can register it alongside the other 15 sectors."""
    datasets = []
    for ds in db.scalars(select(m.Dataset).order_by(m.Dataset.slug)):
        pub = [v for v in ds.versions if v.status == "published"]
        datasets.append({"slug": ds.slug, "name": ds.name, "source": ds.source.slug, "update_frequency": ds.update_frequency,
                         "published_versions": [v.version_label for v in pub], "loaded": bool(pub)})
    metrics = [{"slug": x.slug, "name": x.name, "unit": x.unit, "domain": x.domain} for x in db.scalars(select(m.Metric).order_by(m.Metric.slug))]
    content = {t: {"label": ct.label, "prefix": ct.prefix, "node_type": ct.node_type,
                   "count": len(list(db.scalars(select(ct.model.id).where(public_filter(ct.model)))))} for t, ct in CONTENT_TYPES.items()}
    return _envelope("manifest", {
        "atlas": {"name": f"{_sector()['name']} Intelligence Atlas", "api_base": "/api/v1"},
        "finest_geography": "state",
        "entity_types": list(ENTITY_TYPES), "relationship_types": list(REL_TYPES),
        "content": content, "metrics": metrics, "datasets": datasets,
        "consumers": {
            "critical-infrastructure-platform": ["/integrations/manifest", "/integrations/network?scope=cross-sector"],
            "network-dynamics-engine": ["/integrations/network"],
            "marketanalytics360": ["/integrations/observations"],
            "regulatory-intelligence-knowledge-graph": ["/integrations/regulatory-graph"],
            "autonomous-cyber-defense": ["/integrations/cyber-defense"],
        },
    })


@router.get("/network")
def network(db: Db, scope: str = Query("all", pattern="^(all|knowledge-graph|cross-sector|financial-flows)$")) -> dict:
    """Typed nodes and edges for network analysis. Node keys are namespaced so graphs from other sectors can be merged.

    Edges are qualitative: their weight is uniform unless the source provides a quantity, and no quantity is invented."""
    sector = _sector()["slug"]
    nodes: dict[str, dict[str, Any]] = {}
    edges: list[dict[str, Any]] = []

    def node(key: str, label: str, type_: str, layer: str | None = None) -> str:
        nk = f"{sector}/{key}"
        nodes.setdefault(nk, {"id": nk, "local_key": key, "label": label, "type": type_, "layer": layer, "sector": sector})
        return nk

    if scope in ("all", "knowledge-graph"):
        for n in db.scalars(select(m.KnowledgeGraphNode).where(public_filter(m.KnowledgeGraphNode))):
            if n.type != "Source":
                node(n.key, n.label, n.type)
        for e in db.scalars(select(m.KnowledgeGraphEdge).where(public_filter(m.KnowledgeGraphEdge))):
            s, t = f"{sector}/{e.source_key}", f"{sector}/{e.target_key}"
            if s in nodes and t in nodes:
                edges.append({"source": s, "target": t, "type": e.rel_type, "weight": None, "confidence": e.confidence,
                              "evidence": e.evidence, "layer": "knowledge-graph"})
    rels = list(db.scalars(select(m.IndustryRelationship).where(public_filter(m.IndustryRelationship))))
    if scope in ("all", "cross-sector"):
        for r in rels:
            if r.kind != "cross_sector":
                continue
            src = node(r.from_key, r.from_label, "CriticalInfrastructureSector", "cross-sector")
            dst = node(r.to_key, r.to_label, "CriticalInfrastructureSector", "cross-sector")
            edges.append({"source": src, "target": dst, "type": "SUPPLIES_CATEGORY", "weight": None, "confidence": r.confidence,
                          "evidence": r.description, "exchanged": r.exchanged, "layer": "cross-sector"})
    if scope in ("all", "financial-flows"):
        for r in rels:
            if r.kind == "supply_chain_node":
                node(f"flow:{r.from_key}", r.from_label, "FlowCategory", (r.details or {}).get("layer"))
        for r in rels:
            if r.kind == "supply_chain":
                edges.append({"source": node(f"flow:{r.from_key}", r.from_label, "FlowCategory"), "target": node(f"flow:{r.to_key}", r.to_label, "FlowCategory"),
                              "type": "FLOWS_TO", "weight": None, "confidence": r.confidence, "evidence": r.description, "exchanged": r.exchanged, "layer": "financial-flows"})
    return scrub(_envelope("network", {"scope": scope, "directed": True, "weights": "uniform (null) - no flow sizes are published by this Atlas",
                                       "node_count": len(nodes), "edge_count": len(edges), "nodes": list(nodes.values()), "edges": edges}))


@router.get("/observations")
def observations(db: Db, metric: str | None = None, entity: str | None = None, region: str | None = None, dataset: str | None = None,
                 period: str | None = None, offset: int = Query(0, ge=0), limit: int = Query(5000, ge=1, le=20000)) -> dict:
    """Tidy statistical observations with full lineage, one row per (metric, entity, region, period, dataset version).

    Missing and suppressed values are null with a suppression_status - never zero. Series from different programmes are
    never merged: the dataset and version are part of every row's identity."""
    rows = obs.fetch(db, limit=offset + limit, metric=metric, entity_key=entity, region=region, dataset=dataset, period=period)[offset:]
    out = [{"sector": _sector()["slug"], **obs.compact(o), "period_type": o.period_type, "entity_type": o.entity_type,
            "source": o.source.slug, "retrieved_at": o.dataset_version.retrieved_at.isoformat()} for o in rows]
    return _envelope("observations", {"offset": offset, "count": len(out), "has_more": len(out) == limit, "rows": out})


@router.get("/regulatory-graph")
def regulatory_graph(db: Db) -> dict:
    """Regulatory documents with status and verification date, and their published links to the rest of the Atlas."""
    regs = list(db.scalars(select(m.RegulatoryDocument).where(public_filter(m.RegulatoryDocument)).order_by(m.RegulatoryDocument.slug)))
    keys = {f"regulation:{r.slug}" for r in regs}
    nodes = {n.key: n for n in db.scalars(select(m.KnowledgeGraphNode).where(public_filter(m.KnowledgeGraphNode)))}
    links = []
    for e in db.scalars(select(m.KnowledgeGraphEdge).where(public_filter(m.KnowledgeGraphEdge))):
        if e.source_key in keys or e.target_key in keys:
            other = e.target_key if e.source_key in keys else e.source_key
            if other in nodes and nodes[other].type != "Source":
                links.append({"source": e.source_key, "target": e.target_key, "type": e.rel_type, "other_type": nodes[other].type,
                              "other_label": nodes[other].label, "confidence": e.confidence})
    documents = [{"key": f"regulation:{r.slug}", "name": r.name, "summary": r.summary, "issuing_authority": r.issuing_authority,
                  "jurisdiction": r.jurisdiction, "doc_type": r.doc_type, "legal_status": r.legal_status,
                  "publication_date": r.publication_date, "effective_date": r.effective_date, "revision_date": r.revision_date,
                  "official_url": r.official_url, "last_verified": r.last_verified.isoformat() if r.last_verified else None,
                  "versions": [{"label": v.label, "date": v.date, "change_summary": v.change_summary} for v in r.versions]} for r in regs]
    return _envelope("regulatory-graph", {"note": "Summaries, not legal text. Each legal_status is as of last_verified; re-verify before relying on it.",
                                          "documents": documents, "links": links})


@router.get("/cyber-defense")
def cyber_defense(db: Db) -> dict:
    """Threat categories and defensive controls mapped to NIST CSF 2.0 functions. Defensive knowledge only:
    no exploit, technique or real-organisation vulnerability data exists in this Atlas."""
    threats = [{"key": f"threat:{t.slug}", "name": t.name, "summary": t.summary} for t in
               db.scalars(select(m.ThreatCategory).where(public_filter(m.ThreatCategory)).order_by(m.ThreatCategory.slug))]
    controls = []
    for c in db.scalars(select(m.SecurityControl).where(public_filter(m.SecurityControl)).order_by(m.SecurityControl.slug)):
        d = c.details or {}
        controls.append({"key": f"control:{c.slug}", "name": c.name, "summary": c.summary, "csf_function": d.get("csf_function"),
                         "objective": d.get("objective"), "threats_addressed": [f"threat:{x}" for x in d.get("threats_addressed") or []],
                         "standards": d.get("standards") or [], "evidence": d.get("evidence") or [], "verification": d.get("verification") or []})
    return _envelope("cyber-defense", {"framework": "NIST CSF 2.0 (editorial alignment)", "threats": threats, "controls": controls,
                                       "note": "Educational control library. Not a certification, not an assessment of any organisation."})
