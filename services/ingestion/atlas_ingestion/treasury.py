"""Treasury Fiscal Data API (keyless): federal debt outstanding and average interest rates on Treasury securities.

These describe the Treasury market, the foundation of U.S. financial markets (collateral, benchmark rates,
safe assets). Only published values are stored; no derived series.
"""
from __future__ import annotations

from datetime import date
from typing import Any

from .core import ObservationRecord, Snapshot, http_client, request_with_retry

API = "https://api.fiscaldata.treasury.gov/services/api/fiscal_service"
DEBT = "/v2/accounting/od/debt_to_penny"
RATES = "/v2/accounting/od/avg_interest_rates"
# security_desc -> entity key, for the rows the Atlas stores
RATE_SERIES = {
    "Total Marketable": "treasury:total-marketable",
    "Treasury Bills": "treasury:bills",
    "Treasury Notes": "treasury:notes",
    "Treasury Bonds": "treasury:bonds",
    "Treasury Inflation-Protected Securities (TIPS)": "treasury:tips",
    "Total Interest-bearing Debt": "treasury:total-interest-bearing",
}


def parse_debt(rows: list[dict[str, Any]]) -> list[ObservationRecord]:
    """Keep the last published record of each calendar year (pure; unit-tested)."""
    last: dict[str, dict[str, Any]] = {}
    for r in rows:
        d = str(r.get("record_date", ""))
        if len(d) == 10 and (d[:4] not in last or d > last[d[:4]]["record_date"]):
            last[d[:4]] = r
    out: list[ObservationRecord] = []
    for year, r in sorted(last.items()):
        for metric, col in (("public-debt-outstanding", "tot_pub_debt_out_amt"), ("debt-held-by-public", "debt_held_public_amt")):
            raw = r.get(col)
            v = None if raw in (None, "", "null") else float(raw)
            out.append(ObservationRecord(metric=metric, entity_type="series", entity_key="treasury:federal-debt", entity_label="Federal debt (Debt to the Penny)",
                                         period=year, unit="USD", value=v, suppression_status="none" if v is not None else "not_available",
                                         coverage=f"Debt to the Penny, last record date of the year ({r['record_date']})",
                                         quality_flag="year to date" if year == str(date.today().year) else None))
    return out


def parse_rates(rows: list[dict[str, Any]]) -> list[ObservationRecord]:
    out: list[ObservationRecord] = []
    for r in rows:
        key = RATE_SERIES.get(str(r.get("security_desc", "")).strip())
        d = str(r.get("record_date", ""))
        if key is None or len(d) != 10:
            continue
        raw = r.get("avg_interest_rate_amt")
        v = None if raw in (None, "", "null") else float(raw)
        out.append(ObservationRecord(metric="avg-interest-rate-treasury", entity_type="series", entity_key=key,
                                     entity_label=f"Average interest rate - {r['security_desc']}", period=d[:7], period_type="month",
                                     unit="percent", value=v, suppression_status="none" if v is not None else "not_available",
                                     coverage=f"{r.get('security_type_desc', '')} securities, month-end record date {d}"))
    return out


def _all(client, path: str, params: dict[str, Any]) -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    page = 1
    while True:
        data = request_with_retry(client, "GET", API + path, params=params | {"page[size]": 10000, "page[number]": page}).json()
        out.extend(data.get("data", []))
        if page >= int(data.get("meta", {}).get("total-pages", 1)):
            return out
        page += 1


def fetch(first_year: int = 2005) -> Snapshot:
    today = date.today()
    snap = Snapshot(dataset="treasury-debt-rates", adapter="treasury", version_label=today.isoformat(), retrieved_at=today,
                    source_urls=[API + DEBT, API + RATES])
    with http_client() as client:
        debt = _all(client, DEBT, {"filter": f"record_date:gte:{first_year}-01-01", "fields": "record_date,tot_pub_debt_out_amt,debt_held_public_amt"})
        rates = _all(client, RATES, {"filter": f"record_date:gte:{first_year}-01-01"})
    snap.records = parse_debt(debt) + parse_rates(rates)
    snap.notes.append(f"{len(debt)} daily debt records reduced to the last record of each year; {len(rates)} monthly rate rows filtered to {len(RATE_SERIES)} series.")
    return snap
