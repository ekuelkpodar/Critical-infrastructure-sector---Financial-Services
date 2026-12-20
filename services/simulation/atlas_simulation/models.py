"""Synthetic, educational financial-resilience models.

Every model here runs on fictional, abstract quantities. Nothing references a real bank, market, payment
system or customer, and no model searches for "best" things to disrupt: shocks are exogenous random events,
and the only levers offered to the user are defensive (liquidity buffers, deposit insurance, capital,
exposure limits, central clearing, intraday liquidity, failover capacity, staffing).
"""
from __future__ import annotations

from typing import Any

import networkx as nx
import numpy as np
import simpy
from pydantic import BaseModel, Field


def _band(a: np.ndarray) -> dict[str, list[float]]:
    """Percentile band across runs (axis 0) for each time step."""
    p5, p50, p95 = np.percentile(a, [5, 50, 95], axis=0)
    return {"p5": np.round(p5, 2).tolist(), "p50": np.round(p50, 2).tolist(), "p95": np.round(p95, 2).tolist(),
            "mean": np.round(a.mean(axis=0), 2).tolist()}


def _stat(a: np.ndarray, digits: int = 3) -> dict[str, float]:
    return {"mean": round(float(a.mean()), digits), "p5": round(float(np.percentile(a, 5)), digits),
            "p95": round(float(np.percentile(a, 95)), digits)}


# --------------------------------------------------------------------------- 1. Monte Carlo bank run and liquidity
class BankRunParams(BaseModel):
    horizon_days: int = Field(30, ge=10, le=90, title="Horizon (days)")
    runs: int = Field(500, ge=50, le=2000, title="Monte Carlo runs")
    shock_probability: float = Field(0.3, ge=0, le=1, title="Chance that a confidence shock occurs in the horizon")
    shock_severity: float = Field(0.25, ge=0, le=0.8, title="Share of uninsured deposits that try to leave on the worst day")
    withdrawal_speed: float = Field(0.5, ge=0.05, le=1, title="Speed of withdrawals (0 slow - 1 instant digital)")
    liquid_assets: float = Field(0.15, ge=0, le=0.6, title="Liquid asset buffer (share of deposits)")
    insured_share: float = Field(0.6, ge=0, le=1, title="Share of deposits covered by deposit insurance")
    contingency_funding: float = Field(0.10, ge=0, le=0.5, title="Pre-arranged contingency funding (share of deposits)")
    collateral_haircut: float = Field(0.10, ge=0, le=0.5, title="Haircut when pledging securities for funding")
    communication: float = Field(0.5, ge=0, le=1, title="Crisis communication readiness (0 none - 1 rehearsed)")


def bank_run_liquidity(p: BankRunParams, seed: int) -> dict[str, Any]:
    rng = np.random.default_rng(seed)
    n, T, deposits = p.runs, p.horizon_days, 1000.0
    uninsured = deposits * (1 - p.insured_share)
    liquid = np.full(n, deposits * p.liquid_assets)
    funding = np.full(n, deposits * p.contingency_funding * (1 - p.collateral_haircut))
    shocked = rng.random(n) < p.shock_probability
    start = rng.integers(1, max(2, T // 2), size=n)
    # Rehearsed communication damps the peak of the run by up to 40%.
    peak = np.clip(rng.normal(p.shock_severity, 0.05, size=n), 0, 1) * (1 - 0.4 * p.communication)
    decay = 0.25 + 0.6 * (1 - p.withdrawal_speed)  # faster withdrawals concentrate the run in fewer days
    liq_hist, out_hist, gap_hist = np.empty((n, T)), np.empty((n, T)), np.empty((n, T))
    remaining_uninsured = np.full(n, uninsured)
    shortfall_day = np.full(n, -1)
    for t in range(T):
        base_flow = np.maximum(0, rng.normal(0.002, 0.002, size=n)) * deposits  # ordinary daily churn
        since = t - start
        intensity = np.where(shocked & (since >= 0), peak * np.exp(-np.maximum(since, 0) * decay), 0.0)
        run_flow = remaining_uninsured * intensity + deposits * p.insured_share * intensity * 0.05
        remaining_uninsured = np.maximum(0, remaining_uninsured - remaining_uninsured * intensity)
        need = base_flow + run_flow
        from_liquid = np.minimum(liquid, need)
        liquid -= from_liquid
        from_funding = np.minimum(funding, need - from_liquid)
        funding -= from_funding
        gap = need - from_liquid - from_funding
        shortfall_day = np.where((gap > 1e-6) & (shortfall_day < 0), t, shortfall_day)
        liq_hist[:, t], out_hist[:, t], gap_hist[:, t] = liquid + funding, need, gap
    failed = shortfall_day >= 0
    survive = 1 - failed.mean()
    days = shortfall_day[failed].astype(float)
    return {
        "time": list(range(T)),
        "time_label": "Day",
        "series": {"available_liquidity": _band(liq_hist), "withdrawals": _band(out_hist), "unmet_withdrawals": _band(gap_hist)},
        "summary": {
            "probability_all_withdrawals_met": round(float(survive), 3),
            "probability_of_liquidity_shortfall": round(float(failed.mean()), 3),
            "share_of_runs_with_a_shock": round(float(shocked.mean()), 3),
            "first_shortfall_day": _stat(days, 1) if len(days) else None,
            "liquidity_left_at_end": _stat(liq_hist[:, -1], 1),
            "total_withdrawals": _stat(out_hist.sum(axis=1), 1),
        },
        "headline": {"label": "Probability the fictional bank meets every withdrawal", "value": round(float(survive) * 100, 1), "unit": "%"},
        "units": "abstract currency units (deposits = 1,000)",
    }


# --------------------------------------------------------------------------- 2. Network contagion
class ContagionParams(BaseModel):
    banks: int = Field(24, ge=8, le=60, title="Fictional banks")
    connectivity: float = Field(0.08, ge=0.02, le=0.6, title="Probability that two banks have an exposure")
    interbank_share: float = Field(0.25, ge=0.02, le=0.5, title="Interbank lending as a share of assets")
    capital_ratio: float = Field(0.06, ge=0.02, le=0.25, title="Capital as a share of assets")
    exposure_limit: float = Field(1.0, ge=0.1, le=1.0, title="Largest exposure to one counterparty (share of capital)")
    cleared_share: float = Field(0.0, ge=0, le=0.9, title="Share of exposures centrally cleared")
    recovery_rate: float = Field(0.4, ge=0, le=0.9, title="Recovery on exposures to a failed bank")
    trials: int = Field(150, ge=30, le=600, title="Random trials per shock size")


def _bank_network(rng: np.random.Generator, p: ContagionParams) -> tuple[nx.DiGraph, np.ndarray, np.ndarray]:
    g = nx.gnp_random_graph(p.banks, p.connectivity, seed=int(rng.integers(0, 2**31 - 1)), directed=True)
    size = rng.pareto(2.0, p.banks) + 1.0  # a few large and many small fictional banks
    assets = size / size.sum() * 1000.0
    capital = assets * p.capital_ratio
    lent = assets * p.interbank_share
    tiers = np.digitize(assets, np.quantile(assets, [0.5, 0.85]))
    for i in g.nodes:
        g.nodes[i]["tier"] = int(2 - tiers[i])  # 0 large, 1 mid-size, 2 small
        g.nodes[i]["label"] = ["Large", "Mid-size", "Small"][int(2 - tiers[i])] + f" fictional bank {i + 1}"
    for i in g.nodes:
        out = list(g.successors(i))
        if not out:
            continue
        w = rng.random(len(out))
        amounts = lent[i] * w / w.sum()
        for j, a in zip(out, amounts):
            g.edges[i, j]["amount"] = float(a)  # i has lent `a` to j: i is exposed to j
    return g, assets, capital


def _cascade(g: nx.DiGraph, capital: np.ndarray, p: ContagionParams, first: int, shock: float) -> int:
    """Default cascade: a failed bank passes its shortfall (losses beyond capital) to its lenders pro rata to their
    exposure, after the recovery rate. Exposure limits cap each loss; centrally cleared exposures are protected."""
    n = len(capital)
    losses = np.zeros(n)
    losses[first] = capital[first] * (1 + shock)
    failed = {first}
    frontier = [first]
    while frontier:
        nxt = []
        for f in frontier:
            lenders = [x for x in g.predecessors(f)]
            exposure = sum(g.edges[x, f]["amount"] for x in lenders)
            if exposure <= 0:
                continue
            shortfall = max(0.0, losses[f] - capital[f]) + exposure * (1 - p.recovery_rate) * min(1.0, shock)
            frac = min(1.0, shortfall / exposure)
            for lender in lenders:
                if lender in failed:
                    continue
                amt = g.edges[lender, f]["amount"] * (1 - p.cleared_share)
                losses[lender] += min(amt * frac, capital[lender] * p.exposure_limit)
                if losses[lender] >= capital[lender] * 0.999:
                    failed.add(lender)
                    nxt.append(lender)
        frontier = nxt
    return len(failed)


def interbank_contagion(p: ContagionParams, seed: int) -> dict[str, Any]:
    rng = np.random.default_rng(seed)
    g, assets, capital = _bank_network(np.random.default_rng(seed), p)
    shocks = np.round(np.linspace(0, 2.0, 11), 2)  # shock = losses beyond the first bank's capital, as a multiple of it
    curve = np.empty((p.trials, len(shocks)))
    for si, sh in enumerate(shocks):
        for k in range(p.trials):
            first = int(rng.integers(0, p.banks))  # the initially failing bank is drawn at random, never chosen
            curve[k, si] = (_cascade(g, capital, p, first, float(sh)) - 1) / max(1, p.banks - 1)
    mid = int(np.argmin(np.abs(shocks - 1.0)))
    tiers = ["Large banks", "Mid-size banks", "Small banks"]
    return {
        "time": shocks.tolist(),
        "time_label": "Size of the initial loss (multiple of the first bank's capital)",
        "series": {"share_of_other_banks_failing": _band(curve * 100)},
        "network": {
            "nodes": [{"id": str(i), "label": d["label"], "layer": d["tier"]} for i, d in g.nodes(data=True)],
            "layer_names": tiers,
            "edges": [{"source": str(a), "target": str(b), "added": False} for a, b in g.edges()],
        },
        "summary": {
            "exposures_in_network": g.number_of_edges(),
            "average_contagion_at_1x_shock_pct": _stat(curve[:, mid] * 100, 1),
            "probability_of_any_contagion_at_1x": round(float((curve[:, mid] > 0).mean()), 3),
            "worst_case_share_failing_pct": round(float(curve.max() * 100), 1),
        },
        "headline": {"label": "Average share of other banks failing after a 1x initial loss", "value": round(float(curve[:, mid].mean() * 100), 1), "unit": "%"},
        "units": "percent of the other fictional banks that fail",
    }


# --------------------------------------------------------------------------- 3. System dynamics: intraday settlement liquidity
class SettlementParams(BaseModel):
    payments_per_hour: float = Field(100, ge=10, le=500, title="Payments to send per hour (value units)")
    opening_balance: float = Field(40, ge=0, le=1000, title="Opening reserve balance")
    intraday_credit: float = Field(30, ge=0, le=1000, title="Intraday credit available")
    early_sending: float = Field(0.5, ge=0, le=1, title="Throughput discipline: send early rather than wait (0-1)")
    liquidity_saving: float = Field(0.3, ge=0, le=0.9, title="Liquidity-saving mechanism efficiency (offsetting queued payments)")
    outage_start_hour: float = Field(6, ge=0, le=16, title="A large counterparty stops sending at hour")
    outage_hours: float = Field(4, ge=0, le=10, title="Counterparty outage length (hours)")
    counterparty_share: float = Field(0.4, ge=0, le=0.8, title="Share of incoming payments from that counterparty")


def settlement_liquidity(p: SettlementParams, seed: int) -> dict[str, Any]:
    dt, day = 0.05, 18.0
    steps = int(day / dt)
    balance, queue, settled, demanded = p.opening_balance, 0.0, 0.0, 0.0
    # Senders who wait push their payments towards the afternoon; throughput discipline flattens the profile.
    def profile(t: float) -> float:
        late = 1.0 + (1 - p.early_sending) * (t / day - 0.5) * 2
        return max(0.0, late)
    t_out, bal_out, q_out, set_out = [], [], [], []
    for i in range(steps):
        t = i * dt
        outflow_due = p.payments_per_hour * profile(t)
        in_outage = p.outage_start_hour <= t < p.outage_start_hour + p.outage_hours
        incoming = p.payments_per_hour * profile(t) * (1 - (p.counterparty_share if in_outage else 0.0))
        demanded += outflow_due * dt
        queue += outflow_due * dt
        # Offsetting settles part of the queue against incoming payments without using balance.
        offset = min(queue, incoming * dt * p.liquidity_saving)
        queue -= offset
        settled += offset
        balance += incoming * dt - offset
        capacity = balance + p.intraday_credit
        pay = min(queue, max(0.0, capacity))
        queue -= pay
        balance -= pay
        settled += pay
        if i % int(0.5 / dt) == 0:
            t_out.append(round(t, 2)); bal_out.append(round(balance, 2)); q_out.append(round(queue, 2)); set_out.append(round(settled / demanded * 100 if demanded else 100, 2))
    share = settled / demanded * 100 if demanded else 100.0
    peak_queue = max(q_out)
    single = lambda xs: {"mean": xs, "p50": xs}  # deterministic model: one trajectory
    return {
        "time": t_out,
        "time_label": "Hour of the settlement day",
        "series": {"queued_payments": single(q_out), "reserve_balance": single(bal_out), "share_settled_pct": single(set_out)},
        "summary": {"share_of_value_settled_by_close_pct": round(share, 2), "peak_queue": round(peak_queue, 2),
                    "value_left_unsettled_at_close": round(queue, 2), "lowest_balance": round(min(bal_out), 2)},
        "headline": {"label": "Share of payment value settled by the close", "value": round(share, 1), "unit": "%"},
        "units": "abstract value units (deterministic model)",
    }


# --------------------------------------------------------------------------- 4. Discrete-event processor outage recovery
class ProcessorRecoveryParams(BaseModel):
    horizon_hours: int = Field(72, ge=24, le=240, title="Horizon (hours)")
    batches_per_hour: float = Field(40, ge=1, le=200, title="Transaction batches arriving per hour")
    lanes: int = Field(4, ge=1, le=16, title="Processing lanes")
    process_minutes: float = Field(5.0, ge=0.5, le=60, title="Average minutes to process a batch")
    outage_start_hour: int = Field(8, ge=1, le=100, title="Primary site outage starts at hour")
    outage_hours: float = Field(6, ge=0, le=72, title="Outage length (hours)")
    failover_share: float = Field(0.0, ge=0, le=1, title="Failover capacity at the backup site (share of lanes)")
    staff_availability: float = Field(1.0, ge=0.3, le=1, title="Staff availability after the outage (share)")
    surge_lanes: int = Field(0, ge=0, le=8, title="Extra lanes added during recovery")
    replications: int = Field(30, ge=10, le=200, title="Replications")


def _processor_once(p: ProcessorRecoveryParams, rng: np.random.Generator) -> tuple[np.ndarray, list[float]]:
    env = simpy.Environment()
    horizon = float(p.horizon_hours)
    out_start, out_end = float(p.outage_start_hour), float(p.outage_start_hour) + p.outage_hours
    lanes_after = max(1, int(round(p.lanes * p.staff_availability)) + p.surge_lanes)
    lanes_failover = int(round(p.lanes * p.failover_share))
    capacity = max(p.lanes, lanes_after)
    res = simpy.PriorityResource(env, capacity=capacity)
    backlog = np.zeros(p.horizon_hours * 4)  # sampled every 15 minutes
    waits: list[float] = []
    state = {"queue": 0}

    def blocker(start: float, end: float):
        if end <= start:
            return
        yield env.timeout(start)
        with res.request(priority=-1) as req:
            yield req
            yield env.timeout(max(0.0, end - env.now))

    for _ in range(capacity - lanes_failover):  # outage: only failover lanes keep working
        env.process(blocker(out_start, out_end))
    for _ in range(capacity - p.lanes):  # before the outage only the normal lanes work
        env.process(blocker(0.0, out_start))
    for _ in range(capacity - lanes_after):  # after the outage reduced staffing may apply
        env.process(blocker(out_end, horizon))

    def batch():
        arrived = env.now
        state["queue"] += 1
        with res.request(priority=0) as req:
            yield req
            waits.append((env.now - arrived) * 60)
            yield env.timeout(rng.exponential(p.process_minutes / 60))
        state["queue"] -= 1

    def source():
        while True:
            yield env.timeout(rng.exponential(1 / p.batches_per_hour))
            env.process(batch())

    def sampler():
        for i in range(len(backlog)):
            backlog[i] = state["queue"]
            yield env.timeout(0.25)

    env.process(source())
    env.process(sampler())
    env.run(until=horizon)
    return backlog, waits


def processor_outage_recovery(p: ProcessorRecoveryParams, seed: int) -> dict[str, Any]:
    rng = np.random.default_rng(seed)
    runs, all_waits, clear_hours = [], [], []
    end_idx = int((p.outage_start_hour + p.outage_hours) * 4)
    for _ in range(p.replications):
        backlog, waits = _processor_once(p, rng)
        runs.append(backlog)
        all_waits.extend(waits)
        normal = max(1.0, float(np.percentile(backlog[: max(1, p.outage_start_hour * 4)], 90)))
        after = np.nonzero(backlog[end_idx:] <= normal)[0] if end_idx < len(backlog) else np.array([])
        clear_hours.append(after[0] / 4 if len(after) else float("nan"))
    arr = np.array(runs)
    waits_a = np.array(all_waits) if all_waits else np.zeros(1)
    clear = np.array(clear_hours)
    cleared = clear[~np.isnan(clear)]
    utilisation = p.batches_per_hour * p.process_minutes / (60.0 * p.lanes)
    return {
        "time": [round(i / 4, 2) for i in range(arr.shape[1])],
        "time_label": "Hour",
        "series": {"backlog": _band(arr)},
        "summary": {
            "average_wait_minutes": round(float(waits_a.mean()), 2), "p95_wait_minutes": round(float(np.percentile(waits_a, 95)), 2),
            "peak_backlog": _stat(arr.max(axis=1), 1),
            "hours_to_clear_backlog_after_outage": _stat(cleared, 2) if len(cleared) else None,
            "share_of_replications_cleared_within_horizon": round(len(cleared) / len(clear), 3),
            "normal_utilisation": round(utilisation, 2),
        },
        "headline": {"label": "Average hours to clear the backlog after the outage",
                     "value": round(float(cleared.mean()), 1) if len(cleared) else None, "unit": "hours"},
        "units": "transaction batches waiting or in process",
    }


# --------------------------------------------------------------------------- registry and helpers
MODELS: dict[str, tuple[type[BaseModel], Any]] = {
    "bank-run-liquidity": (BankRunParams, bank_run_liquidity),
    "interbank-contagion": (ContagionParams, interbank_contagion),
    "settlement-liquidity": (SettlementParams, settlement_liquidity),
    "processor-outage-recovery": (ProcessorRecoveryParams, processor_outage_recovery),
}
# Parameters that are defensive levers (highlighted in the UI and varied by the sensitivity analysis).
LEVERS = {
    "bank-run-liquidity": ["liquid_assets", "insured_share", "contingency_funding", "communication"],
    "interbank-contagion": ["capital_ratio", "exposure_limit", "cleared_share"],
    "settlement-liquidity": ["opening_balance", "intraday_credit", "early_sending", "liquidity_saving"],
    "processor-outage-recovery": ["failover_share", "surge_lanes", "staff_availability", "lanes"],
}


def parameter_schema(slug: str) -> list[dict[str, Any]]:
    cls, _ = MODELS[slug]
    out = []
    for name, f in cls.model_fields.items():
        meta = {type(x).__name__: x for x in f.metadata}
        lo = getattr(meta.get("Ge"), "ge", None)
        hi = getattr(meta.get("Le"), "le", None)
        is_int = f.annotation is int
        out.append({"name": name, "title": f.title or name, "type": "integer" if is_int else "number", "default": f.default,
                    "min": lo, "max": hi, "step": 1 if is_int else (0.01 if (hi is not None and hi <= 1) else 0.5),
                    "lever": name in LEVERS.get(slug, [])})
    return out


def run_model(slug: str, params: dict[str, Any], seed: int) -> dict[str, Any]:
    if slug not in MODELS:
        raise KeyError(slug)
    cls, fn = MODELS[slug]
    p = cls(**params)
    result = fn(p, int(seed))
    result.update({"model": slug, "seed": int(seed), "params": p.model_dump(), "synthetic": True,
                   "notice": "Synthetic, illustrative simulation on a fictional system. Not a prediction about any real bank, market, payment system or institution."})
    return result


def _headline_number(result: dict[str, Any]) -> float | None:
    return result["headline"]["value"]


def sensitivity(slug: str, params: dict[str, Any], seed: int) -> dict[str, Any]:
    """One-at-a-time sensitivity of the headline result to each defensive lever (low / base / high)."""
    cls, _ = MODELS[slug]
    base_params = cls(**params)
    light = {"runs": 150, "trials": 60, "replications": 12}
    def run(overrides: dict[str, Any]) -> float | None:
        merged = base_params.model_dump() | {k: v for k, v in light.items() if k in cls.model_fields} | overrides
        return _headline_number(run_model(slug, merged, seed))
    base_value = run({})
    rows = []
    for field in parameter_schema(slug):
        if not field["lever"]:
            continue
        name, lo, hi = field["name"], field["min"], field["max"]
        cur = getattr(base_params, name)
        span = (hi - lo) * 0.25
        low_v, high_v = max(lo, cur - span), min(hi, cur + span)
        if field["type"] == "integer":
            low_v, high_v = int(round(low_v)), int(round(high_v))
        rows.append({"parameter": name, "title": field["title"], "low_setting": round(low_v, 3), "high_setting": round(high_v, 3),
                     "low_result": run({name: low_v}), "high_result": run({name: high_v})})
    rows.sort(key=lambda r: -abs((r["high_result"] or 0) - (r["low_result"] or 0)))
    return {"model": slug, "seed": seed, "base_result": base_value, "rows": rows, "synthetic": True,
            "method": "One-at-a-time: each defensive lever is moved a quarter of its allowed range down and up while everything else stays at your settings."}
