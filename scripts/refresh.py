"""Refresh the bundled price history and quarterly SEC facts using Python 3.9+ and curl."""

import json
import os
import tempfile
import subprocess
from datetime import date, datetime, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1]
COMPANIES = {
    "AAPL": 320193, "NVDA": 1045810, "MSFT": 789019,
    "GOOGL": 1652044, "AMZN": 1018724, "TSLA": 1318605,
}
METRICS = {
    "revenue": ("USD", ("RevenueFromContractWithCustomerExcludingAssessedTax",
                        "Revenues", "SalesRevenueNet")),
    "netIncome": ("USD", ("NetIncomeLoss",)),
    "eps": ("USD/shares", ("EarningsPerShareDiluted",)),
}


def fetch(url, agent):
    result = subprocess.run(
        ["curl", "--fail", "--silent", "--show-error", "--location", "--retry", "2",
         "--max-time", "45", "--user-agent", agent, url],
        check=True, stdout=subprocess.PIPE,
    )
    return json.loads(result.stdout)


def historical_prices(symbol):
    url = f"https://query1.finance.yahoo.com/v8/finance/chart/{symbol}?range=1y&interval=1d"
    chart = fetch(url, "Mozilla/5.0")["chart"]["result"][0]
    meta = chart["meta"]
    if meta["currency"] != "USD" or meta["symbol"] != symbol:
        raise ValueError(f"Unexpected quote identity for {symbol}")
    zone = ZoneInfo(meta["exchangeTimezoneName"])
    now = datetime.now(timezone.utc)
    session_end = datetime.fromtimestamp(meta["currentTradingPeriod"]["regular"]["end"], zone)
    prices = {}
    for stamp, close in zip(chart["timestamp"], chart["indicators"]["quote"][0]["close"]):
        day = datetime.fromtimestamp(stamp, zone).date()
        # Yahoo's current daily candle may include an unfinished trading session.
        if close is None or day == session_end.date() and now < session_end:
            continue
        prices[day.isoformat()] = round(close, 2)
    if len(prices) < 200:
        raise ValueError(f"Insufficient closing prices for {symbol}")
    return sorted(prices.items())


def quarterly_facts(cik, agent):
    facts = fetch(f"https://data.sec.gov/api/xbrl/companyfacts/CIK{cik:010d}.json", agent)
    tags = facts["facts"]["us-gaap"]
    filings = {}
    for metric, (unit, alternatives) in METRICS.items():
        for tag in reversed(alternatives):
            for row in tags.get(tag, {}).get("units", {}).get(unit, []):
                if row["form"] not in ("10-Q", "10-K", "10-Q/A", "10-K/A") or "start" not in row:
                    continue
                days = (date.fromisoformat(row["end"]) - date.fromisoformat(row["start"])).days
                if 75 <= days <= 105:
                    periods = filings.setdefault((row["filed"], row["accn"]), {})
                    periods.setdefault((row["start"], row["end"]), {})[metric] = row["val"]

    # Take only explicitly reported standalone quarters with matching comparatives
    # in the same filing. Subtracting annual and YTD EPS would be incorrect.
    candidates = []
    for (filed, accession), periods in filings.items():
        complete = sorted(p for p, values in periods.items() if METRICS.keys() <= values.keys())
        for start, end in complete:
            for prior_start, prior_end in complete:
                gap = (date.fromisoformat(end) - date.fromisoformat(prior_end)).days
                if 355 <= gap <= 375:
                    candidates.append((end, filed, accession, start, prior_start, prior_end))
    if not candidates:
        raise ValueError(f"No comparable standalone quarters for SEC issuer {cik}")
    end, filed, accession, start, prior_start, prior_end = max(candidates)
    periods = filings[(filed, accession)]
    source = f"https://www.sec.gov/Archives/edgar/data/{cik}/{accession.replace('-', '')}/{accession}-index.htm"
    return {
        "start": start, "end": end, "filed": filed, "source": source,
        "priorStart": prior_start, "priorEnd": prior_end,
        **periods[(start, end)],
        **{f"{metric}Prior": value for metric, value in periods[(prior_start, prior_end)].items()},
    }


def main():
    agent = os.environ.get("SEC_USER_AGENT")
    if not agent:
        raise SystemExit("Set SEC_USER_AGENT to your name or organization and contact email.")
    data = {}
    for symbol, cik in COMPANIES.items():
        prices = historical_prices(symbol)
        earnings = quarterly_facts(cik, agent)
        data[symbol] = {"prices": prices, "priceSource": f"https://finance.yahoo.com/quote/{symbol}/history/",
                        "earnings": earnings}
        print(f"{symbol}: {len(prices)} closes to {prices[-1][0]}, quarter ended {earnings['end']}", flush=True)
    directory = ROOT / "data"
    directory.mkdir(exist_ok=True)
    with tempfile.NamedTemporaryFile("w", dir=directory, delete=False) as output:
        json.dump(data, output, separators=(",", ":"), allow_nan=False)
        output.write("\n")
    os.replace(output.name, directory / "stocks.json")


if __name__ == "__main__":
    main()
