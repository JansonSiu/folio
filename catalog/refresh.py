"""Refresh the bundled company directory and fiscal-quarter facts from TradingView."""
import datetime as dt
import json
import os
from pathlib import Path
import tempfile
import urllib.request

ENDPOINT = "https://scanner.tradingview.com/america/scan"
CONFIG = {
    "filter": [
        {"left": "type", "operation": "in_range", "right": ["stock", "dr"]},
        {"left": "exchange", "operation": "in_range", "right": ["NASDAQ", "NYSE", "AMEX"]},
        {"left": "typespecs", "operation": "has_none_of", "right": ["preferred", "unit", "warrant", "right"]},
    ],
    "sort": {"sortBy": "market_cap_basic", "sortOrder": "desc"},
    "range": [0, 18000],
    "columns": ["name", "description", "industry", "total_revenue_fq", "net_income_fq",
                "earnings_per_share_diluted_fq", "fiscal_period_end_fq", "fundamental_currency_code"],
}


# Append compact fact arrays to the existing directory rows. The exported keys
# preserve their meanings if the source field order changes in a later refresh.
FACT_FIELDS = {
    "revenueGrowth": "total_revenue_yoy_growth_fq",
    "incomeGrowth": "net_income_yoy_growth_fq",
    "priceMonth": "Perf.1M",
    "priceDate": "last_bar_update_time",
    "marketCap": "market_cap_basic",
    "dividendYield": "dividends_yield_current",
    "pe": "price_earnings_ttm",
    "basicEps": "earnings_per_share_basic_ttm",
    "annualIncome": "net_income_fy",
    "annualRevenue": "total_revenue_fy",
    "floatShares": "float_shares_outstanding_current",
    "beta": "beta_1_year",
    "nextReport": "earnings_release_next_date",
    "epsEstimate": "earnings_per_share_forecast_next_fq",
    "revenueEstimate": "revenue_forecast_next_fq",
    "employees": "number_of_employees_fy",
    "revenuePerEmployee": "revenue_per_employee_fy",
    "incomePerEmployee": "net_income_per_employee_fy",
    "sector": "sector",
    "country": "country",
    "ipoDate": "ipo_offer_date",
    "cfi": "cfi_code",
    "fiscalYearEnd": "fiscal_period_end_fy",
    "quoteCurrency": "currency",
    "forecastPeriodEnd": "earnings_release_next_calendar_date",
}
DATE_KEYS = {"priceDate", "nextReport", "ipoDate", "fiscalYearEnd", "forecastPeriodEnd"}
WHOLE_KEYS = {"marketCap", "annualIncome", "annualRevenue", "floatShares",
              "revenueEstimate", "employees"}


def fact_value(key, value):
    if value is None:
        return None
    if key in DATE_KEYS:
        return dt.datetime.fromtimestamp(value, dt.timezone.utc).date().isoformat()
    if key in WHOLE_KEYS:
        return round(value)
    return round(value, 5) if isinstance(value, float) else value


def scan(config):
    request = urllib.request.Request(
        ENDPOINT, data=json.dumps(config).encode(), headers={"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(request, timeout=60) as response:
        return json.load(response)


def refresh():
    payload = scan({**CONFIG, "columns": CONFIG["columns"] + list(FACT_FIELDS.values())})
    records = payload["data"]
    if len(records) < 1000 or len(records) != payload["totalCount"]:
        raise ValueError("The exchange directory is incomplete")
    rows = []
    for record in records:
        exchange, symbol = record["s"].split(":", 1)
        ticker, name, industry, revenue, income, eps, period, currency, *facts = record["d"]
        if len(facts) != len(FACT_FIELDS):
            raise ValueError(f"Unexpected field count for {symbol}")
        if ticker != symbol or not name:
            continue
        month = dt.datetime.fromtimestamp(period, dt.timezone.utc).strftime("%Y-%m") if period else None
        rows.append([symbol, name, exchange, industry, currency, month,
                     round(revenue) if revenue is not None else None,
                     round(income) if income is not None else None,
                     round(eps, 4) if eps is not None else None,
                     [fact_value(key, value) for key, value in zip(FACT_FIELDS, facts)]])
    output = Path(__file__).resolve().parent / "stocks.json"
    translations = {"industries": {}, "sectors": {}, "countries": {}}
    for locale, api_lang in (("zh_TW", "zh_TW"), ("zh_CN", "zh")):
        translated = scan({
            **CONFIG, "columns": ["industry", "industry.tr", "sector", "sector.tr", "country", "country.tr"],
            "options": {"lang": api_lang},
        })
        for i, table in enumerate(translations.values()):
            table[locale] = {r["d"][2*i]: r["d"][2*i+1] for r in translated["data"]
                             if r["d"][2*i] and r["d"][2*i+1]}
    snapshot = {**translations, "factKeys": list(FACT_FIELDS),
                "asOf": dt.datetime.now(dt.timezone.utc).date().isoformat(), "rows": rows}
    with tempfile.NamedTemporaryFile("w", encoding="utf-8", dir=output.parent, delete=False) as temp:
        json.dump(snapshot, temp, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
        temp.write("\n")
    os.chmod(temp.name, 0o644)
    os.replace(temp.name, output)
    print(f"Saved {len(rows):,} listings to {output.name}")


if __name__ == "__main__":
    refresh()
