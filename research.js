import { companies, locales } from "./copy.js";

const local = lang => (...values) => values[locales.indexOf(lang)];
const growth = (now, prior) =>
  Number.isFinite(now) && prior > 0 ? now / prior - 1 : null;
const margin = (income, sales) =>
  Number.isFinite(income) && sales > 0 ? income / sales : null;
const rate = value => Number.isFinite(value) ? value / 100 : null;
const percent = (lang, signed = false) => new Intl.NumberFormat(lang, {
  style: "percent", maximumFractionDigits: 1,
  signDisplay: signed ? "exceptZero" : "auto",
}).format;

export function insight(e, lang, facts = {}) {
  const l = local(lang), pct = percent(lang), change = percent(lang, true);
  const annual = margin(e.netIncome, e.revenue) == null;
  const m = annual ? margin(facts.annualIncome, facts.annualRevenue) : margin(e.netIncome, e.revenue);
  const prior = margin(e.netIncomePrior, e.revenuePrior);
  const sales = rate(facts.revenueGrowth) ?? growth(e.revenue, e.revenuePrior);
  const profit = rate(facts.incomeGrowth) ?? growth(e.netIncome, e.netIncomePrior);
  if (m == null) {
    const price = rate(facts.priceMonth);
    const note = price == null ? l("Check the latest income statement for revenue and net income. A missing figure is different from zero.","請查看最新損益表的營收和淨利潤。缺少資料不等於零。","请查看最新利润表的营收和净利润。缺少数据不等于零。") :
      l("One-month price change","一個月股價變幅","一个月股价变化")+" · "+change(price)+" ("+facts.priceDate+"). "+
      l("This shows how the stock traded. To assess profitability, look for sales and net income in the latest report.","這反映股價走勢。要了解盈利能力，請查閱最新財報的營收和淨利潤。","这反映股价走势。要了解盈利能力，请查阅最新财报的营收和净利润。");
    return `<section class="readout"><strong>${l("Insufficient data for net margin","資料不足以計算淨利率","数据不足以计算净利率")}</strong><div>${note}</div></section>`;
  }
  const amount = new Intl.NumberFormat(lang, {maximumFractionDigits: 1}).format(Math.abs(m * 100));
  const result = m < 0 ? l("lost","虧損","亏损") : l("earned","賺取","赚取");
  const example = l(
    `For every 100 in sales, the company ${result} ${amount} after all expenses and taxes.`,
    `每 100 元營收，扣除所有開支和稅項後，公司${result} ${amount} 元。`,
    `每 100 元营收，扣除所有开支和税项后，公司${result} ${amount} 元。`);
  const split = !annual && sales > 0 && profit < 0 && e.netIncome > 0;
  const title = !annual && e.netIncome < 0 ? l("The company reported a quarterly loss","公司本季錄得虧損","公司本季录得亏损")
    : !annual && sales > 0 && profit > sales && e.netIncome > 0 && profit < 1 ?
      l("Profit grew faster than sales","盈利增長快於營收","利润增长快于营收")
    : split ? l("Sales rose, but profit fell","營收增加，盈利卻減少","营收增加，利润却减少")
    : prior == null ? l("What’s left after expenses?","扣除開支後還剩多少？","扣除开支后还剩多少？")
    : m > prior ? l("Net margin rose","淨利率上升","净利率上升")
    : m < prior ? l("Net margin fell","淨利率下跌","净利率下降")
    : l("Net margin held steady","淨利率持平","净利率持平");
  const changes = !annual && sales != null && profit != null ?
    l(`Compared with the same quarter last year, revenue changed by ${change(sales)} and net income by ${change(profit)}.`,
      `與去年同期相比，營收變幅為 ${change(sales)}，淨利潤變幅為 ${change(profit)}。`,
      `与去年同期相比，营收变化为 ${change(sales)}，净利润变化为 ${change(profit)}。`) : "";
  const prompt = annual ? l("Quarterly figures are incomplete or sales are nonpositive. Compare the full year with the previous fiscal year.","季度資料不完整或營收不為正數。請與上一財政年度比較。","季度数据不完整或营收不为正数。请与上一财年比较。") : prior == null ?
    l("Find the same quarter last year in the income statement. Divide net income by revenue for each quarter. How much did the company keep or lose per 100 in sales?",
      "找出去年度同期的損益表。把兩季的淨利潤分別除以營收，每 100 元營收的盈虧有何變化？",
      "找出去年同期的利润表。把两季的净利润分别除以营收，每 100 元营收的盈亏有何变化？") :
    l("Open the filing below and compare operating expenses as a share of sales in both quarters. Then check interest, taxes and one-time gains or losses. Which changes help explain the shift in margin?",
      "打開下方的申報文件，比較兩季營運開支佔營收的比例，再查看利息、稅項和一次性損益。哪些變化有助解釋淨利率的變動？",
      "打开下方的申报文件，比较两季运营开支占营收的比例，再查看利息、税项和一次性损益。哪些变化有助解释净利率的变动？");
  return `<section class="readout"><div class="marginStat">${l("Net margin","淨利率","净利率")}
    <strong>${prior == null ? "" : pct(prior) + " → "}${pct(m)}</strong>
    ${annual ? l("Fiscal year","財政年度","财年")+" · "+(facts.fiscalYearEnd || "—") : prior == null ? l("This quarter","本季","本季") : l("Year ago → This quarter","去年同期 → 本季","去年同期 → 本季")}</div>
    <div><strong>${title}</strong><p>${changes} ${example}</p>
    <details><summary>${l("What should I check next?","下一步應查看甚麼？","下一步应该查看什么？")}</summary>${prompt}</details></div></section>`;
}

export function comparison(rows, {lang, data, esc, logo, searchBox, add, tr, date, route}) {
  const l = local(lang), pct = percent(lang), change = percent(lang,true);
  const num = new Intl.NumberFormat(lang,{maximumFractionDigits:2}).format;
  const compact = new Intl.NumberFormat(lang,{notation:"compact",maximumFractionDigits:2}).format;
  const selected = rows.map(c => c.symbol);
  const earnings = c => data[c.symbol]?.earnings ?? {
    end:c.period, revenue:c.revenue, netIncome:c.income,
  };
  const formatted = (value, fmt) => Number.isFinite(value) ? fmt(value) : "—";
  const money = (v, currency) => currency ? formatted(v, n => compact(n)+" "+currency) : "—";
  const metrics = [
    [tr("industry"), c => c.industries[lang] || c.industry || "—"],
    [l("Market cap","市值","市值"), c => money(c.facts.marketCap,c.facts.quoteCurrency),
      l("Share price × shares outstanding. Compare company size even when share prices differ.","股價乘以已發行股數，可比較不同股價的公司規模。","股价乘以已发行股数，可比较不同股价的公司规模。")],
    [l("P/E · 12 months","市盈率 · 12 個月","市盈率 · 12 个月"), c => formatted(c.facts.pe,n => num(n)+"×"),
      l("Share price divided by earnings per share over the past year. Compare similar businesses and check for unusual earnings.","股價除以過去一年的每股盈利。宜比較業務相近的公司，並留意異常盈利。","股价除以过去一年的每股收益。宜比较业务相近的公司，并留意异常盈利。")],
    [l("Dividend yield","股息率","股息率"), c => formatted(c.facts.dividendYield,n => num(n)+"%"),
      l("Indicated annual dividends divided by share price. Future payments can change.","預期全年股息除以股價。實際派息可能改變。","预计全年股息除以股价。实际派息可能改变。")],
    [tr("quarter"), (c,e) => e.end || "—"],
    ...["revenue","netIncome"].map(k => [tr(k), (c,e) => money(e[k],data[c.symbol] ? "USD" : c.currency),
      tr(k === "revenue" ? "revDef" : "netDef")]),
    [l("Net margin","淨利率","净利率"), (c,e) => formatted(margin(e.netIncome,e.revenue),pct),
      l("Net income divided by sales. A 15% margin means 15 in profit for every 100 in sales.","淨利潤除以營收。15% 代表每 100 元營收賺取 15 元。","净利润除以营收。15% 代表每 100 元营收赚取 15 元。")],
    ...["revenue","netIncome"].map(k => [tr(k)+l(" growth","按年增長","同比增长"), (c,e) => formatted(data[c.symbol] ? growth(e[k],e[k+"Prior"]) : rate(c.facts[k === "revenue" ? "revenueGrowth" : "incomeGrowth"]),change),
      l("Change from the same quarter a year earlier. Check for losses in either period before interpreting growth.","與去年同期相比的變幅，請留意兩期是否有虧損。","与去年同期相比的变化，请留意两期是否有亏损。")]),
    [l("Annual net margin","全年淨利率","全年净利率"), c =>
      formatted(margin(c.facts.annualIncome,c.facts.annualRevenue), v => pct(v)+" · "+(c.facts.fiscalYearEnd || "—")),
      l("Profit as a share of sales over the full fiscal year ending on the date shown. Use this row to compare companies without quarterly data.","截至所示日期的全年淨利潤佔營收比例。可用來比較缺少季度資料的公司。","截至所示日期的全年净利润占营收比例。可用来对比缺少季度数据的公司。")],
    [l("Price · 1 month","股價 · 一個月","股价 · 一个月"), c =>
      formatted(rate(c.facts.priceMonth), v => change(v)+" · "+c.facts.priceDate),
      l("One-month price change as of the date shown. Compare it with the company’s earnings trend.","截至所示日期的一個月股價變幅，可與盈利走勢比較。","截至所示日期的一个月股价变化，可与盈利走势比较。")],
  ];
  const heads = selected.map(s => {
    const rest = selected.filter(x => x !== s);
    return `<th scope="col"><div><a href="${route(s)}">${logo(s)}${esc(s)}</a>
      <a class="discard" aria-label="${l("Remove","移除","移除")} ${esc(s)}" href="#compare/${rest.map(encodeURIComponent).join("/")}">×</a></div></th>`;
  }).join("");
  const body = metrics.map(([label,get,help]) => `<tr><th scope="row">${help ?
    `<details><summary>${label}</summary>${help}</details>` : label}</th>
    ${rows.map(c => `<td>${esc(get(c,earnings(c)))}</td>`).join("")}</tr>`).join("");
  return `<section class="comparison"><h1>${l("Compare stocks","比較股票","对比股票")}</h1>
    <p>${l("Choose up to four companies. Open a metric to learn how to read it.","最多選擇四間公司。點選指標查看解說。","最多选择四家公司。点击指标查看解读。")}</p>
    <div class="compareTools">${rows.length === 4 ? l("Remove a stock to add another.","移除一隻股票以加入另一隻。","移除一只股票以添加另一只。") :
    searchBox()+Object.keys(companies).filter(s => !selected.includes(s)).map(s => `<a href="${add(s)}">+ ${s}</a>`).join("")}</div>
    ${!rows.length ? "" : `<div class="tableScroll" tabindex="0"><table style="--count:${rows.length}" aria-label="${tr("compare")}"><thead><tr><th scope="col">${l("Metric","指標","指标")}</th>${heads}</tr></thead>
    <tbody>${body}</tbody></table></div>
    <p class="footnote">${l("Check currencies and quarter dates before comparing. A dash means unavailable.","比較前請核對貨幣及季度日期。破折號表示資料不足。","对比前请核对货币及季度日期。破折号表示数据不足。")}<br>
    ${l("Directory","公司資料","公司资料")} · TradingView · ${date(rows[0].asOf)} · ${l("Featured stocks use SEC quarterly results.","精選股票採用 SEC 季度業績。","精选股票采用 SEC 季度业绩。")}</p>`}</section>`;
}
