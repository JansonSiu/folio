// Labels and period definitions are shared across the entire company directory.
const labels = {
  stats: ["Key stats", "關鍵數據", "关键数据"],
  outlook: ["Upcoming earnings", "下次業績公布", "下次财报"],
  staff: ["Employees", "員工概況", "员工概况"],
  company: ["Company info", "公司資料", "公司资料"],
  terms: [
    "What do these numbers mean?",
    "這些數字代表甚麼？",
    "这些数字代表什么？",
  ],
  asOf: ["Snapshot", "資料截至", "数据截至"],
  fiscal: ["Fiscal year ended", "財政年度截至", "财年截至"],
  marketCap: ["Market capitalization", "市值", "市值"],
  dividendYield: ["Indicated dividend yield", "預期股息率", "预期股息率"],
  pe: [
    "Price-to-earnings ratio · TTM",
    "市盈率 · 過去十二個月",
    "市盈率 · 过去十二个月",
  ],
  basicEps: [
    "Basic EPS · TTM",
    "基本每股盈利 · 過去十二個月",
    "基本每股收益 · 过去十二个月",
  ],
  annualIncome: ["Net income · FY", "淨利潤 · 全年", "净利润 · 全年"],
  annualRevenue: ["Revenue · FY", "營收 · 全年", "营收 · 全年"],
  floatShares: ["Shares available to trade", "流通股數", "流通股数"],
  beta: ["Beta · 1 year", "貝塔系數 · 一年", "贝塔系数 · 一年"],
  nextReport: ["Expected report date", "預計公布日期", "预计发布日期"],
  forecastPeriodEnd: [
    "Expected reporting period end",
    "預計報告期末",
    "预计报告期末",
  ],
  epsEstimate: ["EPS estimate", "預測每股盈利", "每股收益预测"],
  revenueEstimate: ["Revenue estimate", "預測營收", "营收预测"],
  employees: ["Employee count", "員工人數", "员工人数"],
  revenuePerEmployee: [
    "Revenue per employee · FY",
    "每名員工營收 · 全年",
    "人均营收 · 全年",
  ],
  incomePerEmployee: [
    "Net income per employee · FY",
    "每名員工淨利潤 · 全年",
    "人均净利润 · 全年",
  ],
  sector: ["Sector", "板塊", "板块"],
  industry: ["Industry", "行業", "行业"],
  country: ["Country / region", "國家或地區", "国家或地区"],
  exchange: ["Exchange", "交易所", "交易所"],
  ipoDate: ["IPO date", "首次公開招股日期", "首次公开发行日期"],
  cfi: ["CFI code", "金融工具分類代碼", "金融工具分类代码"],
  unknown: ["Unavailable", "暫無資料", "暂无数据"],
  emptyOutlook: [
    "No upcoming forecast is available in this snapshot.",
    "這份資料暫未提供下次業績預測。",
    "这份数据暂未提供下次业绩预测。",
  ],
};
const definitions = [
  [
    "Market cap is the market value of all outstanding shares. Float counts only shares available for public trading.",
    "市值是所有已發行股份的市場總值。流通股數是可供公眾交易的股份數目。",
    "市值是所有已发行股份的市场总值。流通股数是可供公众交易的股份数目。",
  ],
  [
    "P/E compares the share price with a year of earnings per share (EPS). Basic EPS uses the actual weighted-average share count.",
    "市盈率是股價除以一年的每股盈利。基本每股盈利按實際加權平均股數計算。",
    "市盈率等于股价除以一年的每股收益。基本每股收益按实际加权平均股数计算。",
  ],
  [
    "Dividend yield compares the indicated annual dividend with the share price. Beta measures how strongly a stock has moved with the market.",
    "預期股息率是預期全年股息佔股價的比例。貝塔系數反映股價過往對大市變動的敏感程度。",
    "预期股息率是预计全年股息占股价的比例。贝塔系数反映股价过去对大盘变动的敏感程度。",
  ],
  [
    "TTM covers the trailing 12 months. FY covers the reported fiscal year. Upcoming earnings figures are forecasts and can change.",
    "過去十二個月指最近連續十二個月。全年指已公布的財政年度。下次業績數字屬預測，可能變動。",
    "过去十二个月指最近连续十二个月。全年指已公布的财年。下次财报数字属于预测，可能变动。",
  ],
];
function el(tag, text, cls) {
  const element = document.createElement(tag);
  if (text != null) element.textContent = text;
  if (cls) element.className = cls;
  return element;
}
export function companyFacts(c, lang) {
  const li = ["en", "zh-Hant", "zh-Hans"].indexOf(lang);
  const t = (k) => labels[k][li];
  const f = c.facts || {};
  const num = (n, compact = false) =>
    new Intl.NumberFormat(lang, {
      notation: compact ? "compact" : "standard",
      maximumFractionDigits: 2,
    }).format(n);
  const date = (d) =>
    new Intl.DateTimeFormat(lang, {
      dateStyle: "medium",
      timeZone: "UTC",
    }).format(new Date(d + "T12:00:00Z"));
  const month = (d) =>
    new Intl.DateTimeFormat(lang, {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(d + "T12:00:00Z"));
  const reportCurrency = c.currency;
  const vals = {
    ...f,
    industry: c.industries[lang] || c.industry,
    sector: c.sectors[lang] || f.sector,
    exchange: c.exchange,
    country: c.countries[lang] || f.country,
  };
  function fmt(k) {
    const v = vals[k];
    if (v == null || v === "") return t("unknown");
    if (k === "forecastPeriodEnd") return month(v);
    if (["nextReport", "ipoDate"].includes(k)) return date(v);
    if (k === "dividendYield") return num(v) + "%";
    if (
      [
        "marketCap",
        "annualIncome",
        "annualRevenue",
        "basicEps",
        "epsEstimate",
        "revenueEstimate",
        "incomePerEmployee",
        "revenuePerEmployee",
      ].includes(k)
    ) {
      const currency = k === "marketCap" ? f.quoteCurrency : reportCurrency;
      return currency
        ? num(v, !["basicEps", "epsEstimate"].includes(k)) + " " + currency
        : t("unknown");
    }
    if (typeof v === "number")
      return num(v, ["floatShares", "employees"].includes(k));
    if (k === "country" && /^[A-Z]{2}$/.test(v))
      return new Intl.DisplayNames([lang], { type: "region" }).of(v);
    return v;
  }
  const wrapper = el("div", null, "company-facts");
  function group(name, keys) {
    const section = el("section", null, "fact-group");
    section.append(el("h2", t(name)));
    if (
      name === "outlook" &&
      (!f.nextReport || f.nextReport < new Date().toISOString().slice(0, 10))
    ) {
      section.append(el("p", t("emptyOutlook"), "footnote"));
      wrapper.append(section);
      return;
    }
    const list = el("dl", null, "facts-grid");
    for (const key of keys) {
      const item = el("div");
      item.append(el("dt", t(key)), el("dd", fmt(key)));
      list.append(item);
    }
    section.append(list);
    wrapper.append(section);
  }
  group("stats", [
    "marketCap",
    "dividendYield",
    "pe",
    "basicEps",
    "annualIncome",
    "annualRevenue",
    "floatShares",
    "beta",
  ]);
  const note = el("div", null, "fact-notes");
  const source = el("a", "TradingView", "source");
  source.href =
    "https://www.tradingview.com/symbols/" +
    encodeURIComponent(c.exchange + "-" + c.symbol) +
    "/financials-overview/";
  source.target = "_blank";
  source.rel = "noopener noreferrer";
  note.append(el("span", t("asOf") + " · " + date(c.asOf)), source);
  if (f.fiscalYearEnd)
    note.append(el("span", t("fiscal") + " · " + month(f.fiscalYearEnd)));
  wrapper.firstChild.append(note);
  const glossary = el("details", null, "fact-glossary");
  glossary.append(
    el("summary", t("terms")),
    ...definitions.map((d) => el("p", d[li])),
  );
  wrapper.firstChild.append(glossary);
  group("outlook", [
    "nextReport",
    "forecastPeriodEnd",
    "epsEstimate",
    "revenueEstimate",
  ]);
  group("staff", ["employees", "revenuePerEmployee", "incomePerEmployee"]);
  group("company", [
    "sector",
    "industry",
    "country",
    "exchange",
    "ipoDate",
    "cfi",
  ]);
  return wrapper;
}
