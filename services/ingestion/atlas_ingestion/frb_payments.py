"""Federal Reserve Board payment system statistics (FedACH and check services), from the Board's published tables.

Volumes and values are national annual totals for Federal Reserve Banks' services only - they are not totals
for the whole U.S. ACH network or all checks (private-sector operators clear a large share).
"""
from __future__ import annotations

import html
import re
from datetime import date

from .core import ObservationRecord, Snapshot, http_client, request_with_retry

PAGES = {
    "fedach": ("https://www.federalreserve.gov/paymentsystems/fedach_yearlycomm.htm", "frb:fedach", "FedACH (commercial ACH transactions processed by the Federal Reserve)"),
    "check": ("https://www.federalreserve.gov/paymentsystems/check_commcheckcolannual.htm", "frb:check", "Federal Reserve commercial check collection"),
}
# column index in the published table -> (metric, unit, scale)
COLUMNS = {1: ("payment-volume", "items", 1e6), 3: ("payment-value", "USD", 1e9), 7: ("average-payment-value", "USD", 1.0)}
UA = "Mozilla/5.0 (compatible; FinancialServicesIntelligenceAtlas/0.1; educational research client)"


def _cells(row: str) -> list[str]:
    return [re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", c))).strip() for c in re.findall(r"<t[hd][^>]*>.*?</t[hd]>", row, re.S)]


def parse_table(page: str, entity_key: str, label: str, url: str) -> list[ObservationRecord]:
    """Parse the annual statistics table (pure; unit-tested). Footnote digits appended to a year are dropped."""
    tables = re.findall(r"<table.*?</table>", page, re.S)
    if not tables:
        raise ValueError(f"no statistics table found at {url}")
    out: list[ObservationRecord] = []
    for row in re.findall(r"<tr.*?</tr>", tables[0], re.S):
        cells = _cells(row)
        if len(cells) < 8 or not cells[0][:4].isdigit():
            continue
        year, footnote = cells[0][:4], cells[0][4:]
        for idx, (metric, unit, scale) in COLUMNS.items():
            raw = cells[idx].replace(",", "")
            try:
                v = float(raw) * scale
            except ValueError:
                v = None
            out.append(ObservationRecord(metric=metric, entity_type="payment_service", entity_key=entity_key, entity_label=label,
                                         period=year, unit=unit, value=v, suppression_status="none" if v is not None else "not_available",
                                         quality_flag=f"source footnote {footnote}" if footnote else None,
                                         coverage=f"Federal Reserve Banks' service only; annual totals as published at {url}"))
    return out


def fetch() -> Snapshot:
    today = date.today()
    snap = Snapshot(dataset="frb-payment-services", adapter="frb_payments", version_label=today.isoformat(), retrieved_at=today)
    with http_client() as client:
        client.headers["User-Agent"] = UA
        for _key, (url, entity, label) in PAGES.items():
            page = request_with_retry(client, "GET", url).text
            snap.source_urls.append(url)
            snap.records.extend(parse_table(page, entity, label, url))
    snap.notes.append("Volumes converted from millions of items and values from billions of dollars as published. Values are nominal dollars.")
    return snap
