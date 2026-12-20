"""FDIC BankFind Suite (keyless): historical state-level banking aggregates and bank failures.

Two datasets:
- ``fdic-state-banking``: the BankFind "summary" aggregates (number of FDIC-insured institutions, total
  assets, total deposits, employees) by headquarters state and year, separately for commercial banks (CB)
  and savings institutions (SI). These are already aggregates published by the FDIC.
- ``fdic-bank-failures``: the failures list, summed to national annual totals in memory. Institution-level
  rows (names, cities, certificate numbers) are discarded before anything is stored.
"""
from __future__ import annotations

from collections import defaultdict
from datetime import date
from typing import Any

from .core import ObservationRecord, Snapshot, http_client, request_with_retry
from .regions import STATE_FIPS

API = "https://api.fdic.gov/banks"
NATIONAL_ROW = "All States and Territories"
CLASSES = {"CB": ("fdic:commercial-banks", "FDIC-insured commercial banks"),
           "SI": ("fdic:savings-institutions", "FDIC-insured savings institutions")}
ALL = ("fdic:all-insured", "All FDIC-insured institutions (commercial banks plus savings institutions)")
# summary field -> (metric, unit, scale). Dollar fields are published in thousands of dollars.
FIELDS = {"BANKS": ("insured-institutions", "institutions", 1), "ASSET": ("total-assets", "USD", 1000),
          "DEP": ("total-deposits", "USD", 1000), "NUMEMP": ("bank-employees", "employees", 1)}
# The summary file stores the institution count in BANKS on commercial-bank (CB) rows but in COUNT on
# savings-institution (SI) rows (SI rows carry BANKS = 0 before 2025). Verified against the FDIC's published
# year-end totals (for example 2000: 8,315 commercial banks + 1,589 savings institutions = 9,904).
COUNT_FIELD = {"CB": "BANKS", "SI": "COUNT"}
NAME_TO_FIPS = {name.lower(): fips for fips, (_ab, name, _r) in STATE_FIPS.items()}
NAME_TO_FIPS["district of columbia"] = NAME_TO_FIPS.get("district of columbia", "11")


def _region(stname: str) -> str | None:
    if stname == NATIONAL_ROW:
        return "US"
    return NAME_TO_FIPS.get(stname.strip().lower())


def parse_summary(rows: list[dict[str, Any]], years: set[int] | None = None) -> list[ObservationRecord]:
    """Parse BankFind summary rows into observations (pure; unit-tested).

    The all-institutions series is the sum of the CB and SI rows the FDIC publishes for the same state and year.
    It is only produced when both rows are present.
    """
    out: list[ObservationRecord] = []
    sums: dict[tuple[str, str, str], list[float]] = defaultdict(list)
    for row in rows:
        rid = str(row.get("ID", ""))
        kind = rid.split("_", 1)[0]
        if kind not in CLASSES:
            continue
        year = str(row.get("YEAR", ""))
        if not year.isdigit() or (years and int(year) not in years):
            continue
        region = _region(str(row.get("STNAME", "")))
        if region is None:
            continue  # territories and freely associated states are outside the state geography
        key, label = CLASSES[kind]
        cov = ("FDIC BankFind historical summary, year-end; institutions are assigned to the state of their headquarters"
               + ("; national row covers states and territories" if region == "US" else ""))
        for field, (metric, unit, scale) in FIELDS.items():
            raw = row.get(COUNT_FIELD[kind]) if metric == "insured-institutions" else row.get(field)
            value = None if raw is None else float(raw) * scale
            out.append(ObservationRecord(metric=metric, entity_type="institution_class", entity_key=key, entity_label=label,
                                         region_code=region, period=year, unit=unit, value=value,
                                         suppression_status="none" if value is not None else "not_available", coverage=cov))
            if value is not None:
                sums[(metric, region, year)].append(value)
    for (metric, region, year), vals in sums.items():
        if len(vals) != 2:
            continue
        unit = next(u for (mt, u, _s) in FIELDS.values() if mt == metric)
        out.append(ObservationRecord(metric=metric, entity_type="institution_class", entity_key=ALL[0], entity_label=ALL[1],
                                     region_code=region, period=year, unit=unit, value=sum(vals),
                                     coverage="Sum of the FDIC's commercial bank and savings institution summary rows; headquarters-state basis",
                                     note="Computed by this platform as the sum of two published FDIC aggregates."))
    return out


def _parse_date(s: str) -> date | None:
    try:
        mth, day, yr = (int(x) for x in s.split("/"))
        return date(yr, mth, day)
    except (ValueError, AttributeError):
        return None


def parse_failures(rows: list[dict[str, Any]], first_year: int = 1934, last_year: int | None = None,
                   partial_year: int | None = None) -> list[ObservationRecord]:
    """Aggregate failure records to national annual totals (pure; unit-tested). Individual rows are not kept."""
    last_year = last_year or date.today().year
    count: dict[int, int] = defaultdict(int)
    assets: dict[int, float] = defaultdict(float)
    assets_missing: dict[int, int] = defaultdict(int)
    for row in rows:
        d = _parse_date(str(row.get("FAILDATE", "")))
        if d is None or not (first_year <= d.year <= last_year):
            continue
        count[d.year] += 1
        a = row.get("QBFASSET")
        if a is None:
            assets_missing[d.year] += 1
        else:
            assets[d.year] += float(a) * 1000
    out: list[ObservationRecord] = []
    cov = "FDIC failures and assistance transactions, all FDIC-insured institutions, by calendar year of failure"
    for y in range(first_year, last_year + 1):
        n = count.get(y, 0)
        out.append(ObservationRecord(metric="bank-failures", entity_type="series", entity_key="fdic:failures", entity_label="FDIC-insured institution failures",
                                     period=str(y), unit="institutions", value=float(n), coverage=cov,
                                     quality_flag="partial year" if y == partial_year else None,
                                     note="Includes assistance transactions as listed by the FDIC." if n else None))
        if n:
            miss = assets_missing.get(y, 0)
            out.append(ObservationRecord(metric="failed-bank-assets", entity_type="series", entity_key="fdic:failures", entity_label="FDIC-insured institution failures",
                                         period=str(y), unit="USD", value=assets.get(y, 0.0) if miss < n else None,
                                         suppression_status="none" if miss < n else "not_available", coverage=cov,
                                         quality_flag=f"assets not reported for {miss} of {n} failures" if miss else None,
                                         note="Total assets at the last report before failure, as listed by the FDIC; nominal dollars."))
    return out


def _paged(client, endpoint: str, params: dict[str, Any], page: int = 10000) -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    offset = 0
    while True:
        r = request_with_retry(client, "GET", f"{API}/{endpoint}", params=params | {"limit": page, "offset": offset})
        data = r.json()
        batch = [d["data"] for d in data.get("data", [])]
        out.extend(batch)
        offset += len(batch)
        if not batch or offset >= int(data.get("meta", {}).get("total", 0)):
            return out


def fetch_state_banking(first_year: int = 2000, last_year: int | None = None) -> Snapshot:
    last_year = last_year or date.today().year - 1
    today = date.today()
    snap = Snapshot(dataset="fdic-state-banking", adapter="fdic", version_label=today.isoformat(), retrieved_at=today)
    params = {"filters": f"YEAR:[{first_year} TO {last_year}]", "fields": "ID,STNAME,YEAR,COUNT," + ",".join(FIELDS)}
    with http_client() as client:
        rows = _paged(client, "summary", params)
    snap.source_urls.append(f"{API}/summary?filters=YEAR:[{first_year} TO {last_year}]")
    snap.records = parse_summary(rows, set(range(first_year, last_year + 1)))
    snap.notes.append(f"{len(rows)} FDIC summary rows read; territories excluded from state rows. Dollar amounts converted from thousands to dollars.")
    return snap


def fetch_failures() -> Snapshot:
    today = date.today()
    snap = Snapshot(dataset="fdic-bank-failures", adapter="fdic", version_label=today.isoformat(), retrieved_at=today)
    with http_client() as client:
        rows = _paged(client, "failures", {"fields": "FAILDATE,QBFASSET"})
    snap.source_urls.append(f"{API}/failures")
    snap.records = parse_failures(rows, last_year=today.year, partial_year=today.year)
    snap.notes.append(f"{len(rows)} failure records aggregated to national annual totals; no institution-level data stored. "
                      f"The current year ({today.year}) is partial as of the retrieval date.")
    return snap
