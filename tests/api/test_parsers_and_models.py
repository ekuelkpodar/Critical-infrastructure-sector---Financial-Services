"""Ingestion parsers (pure functions), simulations and assessment scoring."""
import pytest

from atlas_analytics.assessment import score
from atlas_ingestion.bls import SERIES, parse_bls
from atlas_ingestion.cbp import parse_cbp
from atlas_ingestion.fdic import parse_failures, parse_summary
from atlas_ingestion.frb_payments import parse_table
from atlas_ingestion.treasury import parse_debt, parse_rates
from atlas_simulation.models import MODELS, parameter_schema, run_model, sensitivity

CBP = """fipstate,naics,lfo,emp_nf,emp,qp1_nf,qp1,ap_nf,ap,est
48,52////,-,G,74000,G,1,G,9000000,1277
48,5221//,-,D,0,D,0,D,0,40
48,52////,C,G,100,G,1,G,1,5
48,311///,-,G,5,G,1,G,1,9
48,525///,-,G,5,G,1,G,1,9
"""


def test_cbp_parser_keeps_finance_totals_and_marks_withheld_cells_missing():
    rows = parse_cbp(CBP, 2023, national=False)
    assert rows and all(r.entity_key.startswith("naics:52") for r in rows)      # food manufacturing (311) is ignored
    assert not any(r.entity_key.startswith("naics:525") for r in rows)          # funds and trusts are outside CBP coverage
    tx = [r for r in rows if r.region_code == "48"]
    est = [r for r in tx if r.metric == "establishments" and r.entity_key == "naics:52"]
    assert len(est) == 1 and est[0].value == 1277          # the legal-form sub-row (lfo=C) is not double counted
    emp = [r for r in tx if r.metric == "employment" and r.entity_key == "naics:5221"]
    assert emp and emp[0].value is None and emp[0].suppression_status == "suppressed_by_source"   # withheld is missing, never zero
    absent = [r for r in rows if r.region_code == "01"]
    assert absent and all(r.value is None and r.suppression_status == "suppressed_by_source" for r in absent)


def test_bls_parser_ignores_unknown_series_and_missing_values():
    sid = next(iter(SERIES))
    payload = {"status": "REQUEST_SUCCEEDED", "message": [], "Results": {"series": [
        {"seriesID": sid, "data": [{"year": "2026", "period": "M10", "value": "6377.4", "footnotes": [{}]}, {"year": "2026", "period": "M09", "value": "-", "footnotes": [{}]},
                                   {"year": "2026", "period": "M13", "value": "6370.0", "footnotes": [{}]}]},
        {"seriesID": "UNKNOWN", "data": [{"year": "2026", "period": "M10", "value": "1", "footnotes": [{}]}]}]}}
    records, _ = parse_bls(payload)
    assert {r.period for r in records if r.value is not None} == {"2026-10"}
    assert all(r.value is None or r.value > 0 for r in records)


def test_bls_earnings_are_not_labelled_as_finance_and_insurance():
    earnings = [k for k, v in SERIES.items() if v[0] == "average-hourly-earnings"]
    assert earnings and all(SERIES[k][1] != "naics:52" for k in earnings)   # BLS publishes them for the wider supersector only


def _fdic(id_, st, year, banks, asset):
    # SI rows publish their institution count in COUNT and carry BANKS = 0, as the FDIC summary file does.
    si = id_.startswith("SI")
    return {"ID": id_, "STNAME": st, "YEAR": str(year), "BANKS": 0 if si else banks, "COUNT": banks if si else 0, "ASSET": asset, "DEP": asset, "NUMEMP": 10}


def test_fdic_summary_sums_classes_only_when_both_are_published():
    rows = [_fdic("CB_1", "Texas", 2025, 100, 5000), _fdic("SI_1", "Texas", 2025, 10, 500), _fdic("CB_2", "Ohio", 2025, 50, 700),
            _fdic("CB_3", "Guam", 2025, 1, 1), _fdic("XX_1", "Texas", 2025, 1, 1), _fdic("CB_4", "All States and Territories", 2025, 4000, 9)]
    recs = parse_summary(rows)
    tx_all = [r for r in recs if r.region_code == "48" and r.entity_key == "fdic:all-insured" and r.metric == "insured-institutions"]
    assert len(tx_all) == 1 and tx_all[0].value == 110
    assert not [r for r in recs if r.region_code == "39" and r.entity_key == "fdic:all-insured"]   # only one class: no invented total
    assert [r for r in recs if r.metric == "total-assets" and r.region_code == "48" and r.entity_key == "fdic:commercial-banks"][0].value == 5_000_000
    assert {r.region_code for r in recs} == {"48", "39", "US"}          # territories are outside the state geography
    assert not any(hasattr(r, "cert") for r in recs)


def test_fdic_failures_are_aggregated_to_years_and_zero_years_are_real_zeros():
    rows = [{"FAILDATE": "3/10/2023", "QBFASSET": 1000}, {"FAILDATE": "5/1/2023", "QBFASSET": None}, {"FAILDATE": "1/5/2025", "QBFASSET": 5}]
    recs = parse_failures(rows, first_year=2023, last_year=2025, partial_year=2025)
    counts = {r.period: r for r in recs if r.metric == "bank-failures"}
    assert counts["2023"].value == 2 and counts["2024"].value == 0      # a year with no failures is a published zero, not missing
    assert counts["2025"].quality_flag == "partial year"
    a23 = [r for r in recs if r.metric == "failed-bank-assets" and r.period == "2023"][0]
    assert a23.value == 1_000_000 and "1 of 2" in a23.quality_flag
    assert all(set(r.model_dump()) .isdisjoint({"name", "cert", "city"}) for r in recs)   # no institution identifiers survive


def test_treasury_parsers_keep_last_record_of_year_and_known_series():
    debt = parse_debt([{"record_date": "2024-12-30", "tot_pub_debt_out_amt": "100", "debt_held_public_amt": "80"},
                       {"record_date": "2024-12-31", "tot_pub_debt_out_amt": "101", "debt_held_public_amt": "null"}])
    assert {(r.metric, r.value) for r in debt} == {("public-debt-outstanding", 101.0), ("debt-held-by-public", None)}
    rates = parse_rates([{"record_date": "2026-11-30", "security_desc": "Treasury Bills", "avg_interest_rate_amt": "4.1", "security_type_desc": "Marketable"},
                         {"record_date": "2026-11-30", "security_desc": "Something Else", "avg_interest_rate_amt": "9"}])
    assert len(rates) == 1 and rates[0].entity_key == "treasury:bills" and rates[0].period == "2026-11"


def test_frb_payment_table_parser_strips_footnotes_and_scales_units():
    page = ("<table><tr><th>Year</th><th>Volume</th><th>a</th><th>Value</th><th>b</th><th>c</th><th>d</th><th>Avg</th></tr>"
            "<tr><td>20252</td><td>21,585</td><td>x</td><td>47,101</td><td>x</td><td>x</td><td>x</td><td>2,182</td></tr>"
            "<tr><td>2024</td><td>n.a.</td><td>x</td><td>1</td><td>x</td><td>x</td><td>x</td><td>1</td></tr></table>")
    recs = parse_table(page, "frb:fedach", "FedACH", "https://example.org")
    v25 = {r.metric: r for r in recs if r.period == "2025"}
    assert v25["payment-volume"].value == 21_585_000_000 and v25["payment-value"].value == 47_101_000_000_000
    assert v25["payment-volume"].quality_flag == "source footnote 2"
    assert [r for r in recs if r.period == "2024" and r.metric == "payment-volume"][0].value is None
    with pytest.raises(ValueError):
        parse_table("<p>no table</p>", "frb:fedach", "FedACH", "https://example.org")


def test_every_simulation_is_reproducible_and_labelled_synthetic():
    for slug in MODELS:
        a, b, c = run_model(slug, {}, 7), run_model(slug, {}, 7), run_model(slug, {}, 8)
        assert a["series"] == b["series"] and a["summary"] == b["summary"], slug
        assert a["synthetic"] is True and "synthetic" in a["notice"].lower()
        assert a["seed"] == 7 and a["headline"]["label"]
        if slug != "settlement-liquidity":                  # the system-dynamics model is deterministic
            assert a["series"] != c["series"], slug


def test_simulation_parameters_are_bounded_and_levers_are_defensive():
    import pytest
    for slug in MODELS:
        schema = parameter_schema(slug)
        assert schema and all(p["min"] <= p["default"] <= p["max"] for p in schema)
        with pytest.raises(Exception):
            run_model(slug, {schema[0]["name"]: schema[0]["max"] * 1000 + 1e9}, 1)
        s = sensitivity(slug, {}, 3)
        levers = {p["name"] for p in schema if p["lever"]}
        assert {r["parameter"] for r in s["rows"]} <= levers and s["rows"]


def test_defensive_levers_move_outcomes_the_right_way():
    lo = run_model("bank-run-liquidity", {"liquid_assets": 0.05}, 11)["headline"]["value"]
    hi = run_model("bank-run-liquidity", {"liquid_assets": 0.4}, 11)["headline"]["value"]
    assert hi >= lo
    thin = run_model("interbank-contagion", {"capital_ratio": 0.04}, 11)["headline"]["value"]
    thick = run_model("interbank-contagion", {"capital_ratio": 0.15}, 11)["headline"]["value"]
    assert thick <= thin


TEMPLATE = {"scale": [{"level": i, "name": n} for i, n in enumerate(["Not assessed", "Initial", "Developing", "Defined", "Managed", "Continuously improving"])],
            "disclaimer": "educational", "domains": [
                {"key": "a", "name": "A", "practices": [{"key": "a1", "text": "A1", "evidence": "doc"}, {"key": "a2", "text": "A2"}]},
                {"key": "b", "name": "B", "practices": [{"key": "b1", "text": "B1"}]}]}


def test_assessment_scoring_treats_unrated_as_missing_not_zero():
    r = score(TEMPLATE, {"a1": {"level": 4, "evidence_checked": True}, "ghost": {"level": 5}})
    a, b = r["domains"]
    assert a["average"] == 4 and a["assessed"] == 1          # a2 is unrated and excluded, not averaged in as 0
    assert b["average"] is None and b["level_name"] == "Not assessed"
    assert r["overall"] == 4 and r["completion"]["assessed"] == 1 and r["completion"]["practices"] == 3
    empty = score(TEMPLATE, {})
    assert empty["overall"] is None and all(not v for v in empty["roadmap"].values())


def test_assessment_roadmap_prioritises_lowest_practices():
    r = score(TEMPLATE, {"a1": {"level": 1}, "a2": {"level": 2}, "b1": {"level": 3}})
    assert [x["practice"] for x in r["roadmap"]["Now"]] == ["A1"]
    assert [x["practice"] for x in r["roadmap"]["Next"]] == ["A2"]
    assert [x["practice"] for x in r["roadmap"]["Later"]] == ["B1"]
