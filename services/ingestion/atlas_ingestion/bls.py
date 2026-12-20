"""BLS Public Data API v1 (keyless): Current Employment Statistics for finance and insurance."""
from __future__ import annotations

from datetime import date

from .core import ObservationRecord, Snapshot, http_client, request_with_retry

API = "https://api.bls.gov/publicAPI/v1/timeseries/data/"
# series id -> (metric, entity_key, label, unit, scale). CES "all employees" series are in thousands.
SERIES = {
    "CES5552000001": ("employment", "naics:52", "Finance and insurance", "employees", 1000),
    "CES5552200001": ("employment", "naics:522", "Credit intermediation and related activities", "employees", 1000),
    "CES5552210001": ("employment", "naics:5221", "Depository credit intermediation", "employees", 1000),
    "CES5552300001": ("employment", "naics:523", "Securities, commodity contracts, and other financial investments and related activities", "employees", 1000),
    "CES5552400001": ("employment", "naics:524", "Insurance carriers and related activities", "employees", 1000),
    # BLS publishes average hourly earnings for the Financial Activities supersector (NAICS 52 plus 53, real estate),
    # not for NAICS 52 alone, so it is kept as its own entity and never presented as finance and insurance.
    "CES5500000003": ("average-hourly-earnings", "bls:financial-activities", "Financial activities supersector (finance and insurance plus real estate)", "USD per hour", 1),
}


def parse_bls(payload: dict) -> tuple[list[ObservationRecord], list[str]]:
    records: list[ObservationRecord] = []
    notes: list[str] = [str(x) for x in payload.get("message", [])]
    for series in payload.get("Results", {}).get("series", []):
        sid = series["seriesID"]
        if sid not in SERIES:
            continue
        metric, key, label, unit, scale = SERIES[sid]
        if not series.get("data"):
            notes.append(f"{sid}: no data returned")
        for d in series.get("data", []):
            if not d["period"].startswith("M") or d["period"] == "M13":
                continue
            raw = d["value"].strip()
            codes = [f.get("code") for f in d.get("footnotes", []) if f and f.get("code")]
            texts = [f.get("text", "") for f in d.get("footnotes", []) if f and f.get("text")]
            missing = raw in ("", "-")
            records.append(ObservationRecord(
                metric=metric, entity_type="industry" if key.startswith("naics:") else "series", entity_key=key, entity_label=label, region_code="US",
                period=f"{d['year']}-{d['period'][1:]}", period_type="month", unit=unit,
                value=None if missing else float(raw) * scale,
                suppression_status="not_available" if missing else "none",
                quality_flag=("; ".join(texts)[:60] or None) if codes else None,
                coverage=f"BLS series {sid}, seasonally adjusted" + (", all employees" if sid.endswith("01") else ", all employees' average hourly earnings"),
                verification_status="verified"))
    return records, notes


def fetch(start_year: int | None = None, end_year: int | None = None) -> Snapshot:
    end_year = end_year or date.today().year
    start_year = start_year or end_year - 9  # API v1 returns at most ten years per request
    snap = Snapshot(dataset="bls-finance-employment", adapter="bls", version_label=date.today().isoformat(), retrieved_at=date.today(),
                    source_urls=[API + sid for sid in SERIES])
    with http_client(60) as client:
        r = request_with_retry(client, "POST", API, json={"seriesid": list(SERIES), "startyear": str(start_year), "endyear": str(end_year)})
        payload = r.json()
    if payload.get("status") != "REQUEST_SUCCEEDED":
        raise RuntimeError(f"BLS API did not succeed: {payload.get('status')} {payload.get('message')}")
    snap.records, snap.notes = parse_bls(payload)
    snap.notes.append("Employment converted from thousands to persons. Earnings stored as published.")
    return snap
