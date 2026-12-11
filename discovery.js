const aliases = {
  AAPL: ["apple", "蘋果", "苹果", "iphone", "macbook"],
  GOOGL: ["google", "谷歌", "youtube", "安卓", "alphabet"],
  GOOG: ["google", "谷歌", "alphabet"],
  MSFT: ["microsoft", "微軟", "微软", "windows"],
  NVDA: ["nvidia", "輝達", "英偉達", "英伟达"],
  AMZN: ["amazon", "亞馬遜", "亚马逊", "aws"],
  TSLA: ["tesla", "特斯拉"],
  META: ["facebook", "臉書", "脸书", "instagram", "whatsapp"],
  TSM: ["台積電", "台积电", "tsmc"],
  BABA: ["阿里巴巴", "淘寶", "淘宝"],
  AMD: ["超微", "advanced micro devices"],
  INTC: ["英特爾", "英特尔"],
  MU: ["美光"],
  AVGO: ["博通"],
  DIS: ["迪士尼"],
  NFLX: ["netflix", "網飛", "网飞"],
  JPM: ["摩根大通"],
  "BRK.B": ["波克夏", "巴郡", "伯克希尔", "伯克希爾", "berkshire"],
  COST: ["好市多", "開市客", "开市客"],
  WMT: ["沃爾瑪", "沃尔玛"],
  NKE: ["nike", "耐克"],
  KO: ["coca cola", "可口可樂", "可口可乐"],
  SBUX: ["星巴克"],
  MCD: ["麥當勞", "麦当劳"],
  TCEHY: ["騰訊", "腾讯"],
  SONY: ["索尼"],
  TM: ["豐田", "丰田"],
  XOM: ["埃克森美孚"],
  HSBC: ["匯豐", "汇丰"],
};
const featured = new Set(["AAPL", "GOOGL", "MSFT", "NVDA", "AMZN", "TSLA"]);
const fold = (value) =>
  String(value)
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .trim()
    .replace(/[\s.'’,/&_-]+/g, " ")
    .trim();
let pendingDirectory;

async function directory() {
  if (!pendingDirectory) {
    pendingDirectory = fetch(new URL("./catalog/stocks.json", import.meta.url))
      .then((response) => {
        if (!response.ok) throw new Error("Unable to load stock directory");
        return response.json();
      })
      .then(
        ({
          rows,
          asOf,
          industries,
          factKeys = [],
          sectors = {},
          countries = {},
        }) =>
          rows.map(
            ([
              symbol,
              name,
              exchange,
              industry,
              currency,
              period,
              revenue,
              income,
              eps,
              factValues = [],
            ]) => ({
              symbol,
              name,
              exchange,
              industry,
              currency,
              period,
              revenue,
              income,
              eps,
              asOf,
              facts: Object.fromEntries(
                factKeys.map((key, index) => [key, factValues[index]]),
              ),
              countries: {
                "zh-Hant":
                  countries.zh_TW?.[factValues[factKeys.indexOf("country")]],
                "zh-Hans":
                  countries.zh_CN?.[factValues[factKeys.indexOf("country")]],
              },
              sectors: {
                "zh-Hant":
                  sectors.zh_TW?.[factValues[factKeys.indexOf("sector")]],
                "zh-Hans":
                  sectors.zh_CN?.[factValues[factKeys.indexOf("sector")]],
              },
              industries: {
                "zh-Hans": industries.zh_CN[industry],
                "zh-Hant": industries.zh_TW[industry],
              },
              tickerKey: fold(symbol),
              nameKey: fold(name),
              aliases: (aliases[symbol] || []).map(fold),
            }),
          ),
      )
      .catch((error) => {
        pendingDirectory = undefined;
        throw error;
      });
  }
  return pendingDirectory;
}

// A single insertion, deletion, substitution, or adjacent transposition.
function nearMatch(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (a.length === b.length) {
    return (
      a.slice(i + 1) === b.slice(i + 1) ||
      (a[i] === b[i + 1] &&
        a[i + 1] === b[i] &&
        a.slice(i + 2) === b.slice(i + 2))
    );
  }
  return a.length > b.length
    ? a.slice(i + 1) === b.slice(i)
    : a.slice(i) === b.slice(i + 1);
}

function score(company, term) {
  const { tickerKey, nameKey, aliases } = company;
  if (tickerKey === term) return 0;
  if (aliases.includes(term) || nameKey === term) return 1;
  if (
    nameKey.startsWith(term) ||
    aliases.some((alias) => alias.startsWith(term))
  )
    return 2;
  if (tickerKey.startsWith(term)) return 3;
  if (nameKey.includes(" " + term)) return 4;
  if (term.length > 2 && nameKey.includes(term)) return 5;
  if (
    term.length >= 4 &&
    (nearMatch(term, tickerKey) ||
      nearMatch(term, nameKey.split(" ")[0]) ||
      aliases.some((alias) => nearMatch(term, alias)))
  )
    return 6;
  return Infinity;
}

export async function searchCompanies(query) {
  const term = fold(query);
  if (!term) return [];
  if (term.length === 1) return (await directory()).filter(c => c.tickerKey === term);
  const matches = [];
  for (const company of await directory()) {
    const rank = score(company, term);
    if (Number.isFinite(rank)) matches.push({ company, rank });
  }
  matches.sort(
    (a, b) =>
      a.rank - b.rank ||
      Number(featured.has(b.company.symbol)) -
        Number(featured.has(a.company.symbol)),
  );
  return matches.slice(0, 8).map((item) => item.company);
}

export async function lookupCompany(symbol) {
  const key = fold(symbol);
  return (
    (await directory()).find((company) => company.tickerKey === key) || null
  );
}

const labels = {
  en: [
    "Industry",
    "Share price",
    "Open chart on TradingView",
    "Quarterly earnings",
    "Quarter ended",
    "Revenue",
    "Money earned from sales before expenses.",
    "Net income",
    "Profit or loss after expenses and taxes.",
    "Diluted earnings per share",
    "Profit or loss per share, including shares that could be created.",
    "Unavailable",
    "Financial statements on TradingView",
    "Directory updated",
    "Reporting period unavailable",
  ],
  "zh-Hant": [
    "行業",
    "股價",
    "在 TradingView 開啟圖表",
    "季度業績",
    "季度結束於",
    "營業收入",
    "公司銷售商品或服務所得的收入，尚未扣除開支。",
    "淨利潤",
    "扣除開支及稅款後，公司賺取或虧損的金額。",
    "攤薄每股盈利",
    "計入可能新增的股份後，每股可分得的利潤或虧損。",
    "暫無資料",
    "在 TradingView 查看財務報表",
    "資料更新於",
    "暫無報告期資料",
  ],
  "zh-Hans": [
    "行业",
    "股价",
    "在 TradingView 打开图表",
    "季度业绩",
    "季度结束于",
    "营业收入",
    "公司销售商品或服务所得的收入，尚未扣除开支。",
    "净利润",
    "扣除开支及税款后，公司赚取或亏损的金额。",
    "摊薄每股收益",
    "计入可能新增的股份后，每股可分得的利润或亏损。",
    "暂无数据",
    "在 TradingView 查看财务报表",
    "数据更新于",
    "暂无报告期数据",
  ],
};

function node(tag, text, className) {
  const el = document.createElement(tag);
  if (text != null) el.textContent = text;
  if (className) el.className = className;
  return el;
}
function sourceLink(text, url) {
  const link = node("a", text, "external-source");
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
}

export function mountExternalProfile(container, company, lang = "en") {
  if (!document.querySelector("[data-external-profile-style]")) {
    const sheet = document.createElement("link");
    sheet.rel = "stylesheet";
    sheet.href = new URL("./catalog/profile.css", import.meta.url).href;
    sheet.dataset.externalProfileStyle = "";
    document.head.append(sheet);
  }
  const t = labels[lang] || labels.en;
  const profile = node("article", null, "external-profile");
  const { symbol, name, exchange, currency, period, asOf } = company;
  const title = node("h1", name);
  const industry = company.industries?.[lang] || company.industry || t[11];
  const heading = node("header", null, "external-heading");
  if (!container.previousElementSibling?.matches(".detailTitle"))
    heading.append(title);
  heading.append(
    node("p", exchange + " · " + t[0] + " · " + industry, "external-meta"),
  );
  const locale =
    lang === "zh-Hant" ? "zh_TW" : lang === "zh-Hans" ? "zh" : "en";
  const host = lang === "zh-Hant" ? "tw" : lang === "zh-Hans" ? "cn" : "www";
  const base =
    "https://" +
    host +
    ".tradingview.com/symbols/" +
    encodeURIComponent(exchange + "-" + symbol) +
    "/";
  const chart = node("section", null, "external-panel");
  const frame = node("iframe");
  frame.title = symbol + " · " + t[1];
  frame.loading = "lazy";
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  const chartOptions = {
    symbol: exchange + ":" + symbol,
    dateRange: "12M",
    colorTheme: "light",
    width: "100%",
    height: 300,
    isTransparent: true,
    autosize: false,
    chartOnly: false,
    locale,
  };
  frame.src =
    "https://s.tradingview.com/embed-widget/mini-symbol-overview/?locale=" +
    locale +
    "#" +
    encodeURIComponent(JSON.stringify(chartOptions));
  chart.append(node("h2", t[1]), frame, sourceLink(t[2], base));
  const earnings = node("section", null, "external-panel");
  const month =
    period &&
    new Intl.DateTimeFormat(lang, {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(period + "-01T00:00:00Z"));
  earnings.append(
    node("h2", t[3]),
    node("p", month ? t[4] + " " + month : t[14], "external-meta"),
  );
  const grid = node("div", null, "external-metrics");
  [company.revenue, company.income, company.eps].forEach((value, i) => {
    const tile = node("div");
    const number =
      currency && Number.isFinite(value)
        ? new Intl.NumberFormat(lang, {
            notation: i === 2 ? "standard" : "compact",
            maximumFractionDigits: 2,
            minimumFractionDigits: i === 2 ? 2 : 0,
          }).format(value) +
          " " +
          currency
        : t[11];
    tile.append(
      node("h3", t[5 + i * 2]),
      node("strong", number),
      node("p", t[6 + i * 2]),
    );
    grid.append(tile);
  });
  earnings.append(
    grid,
    sourceLink(t[12], base + "financials-income-statement/"),
  );
  const fetched = new Intl.DateTimeFormat(lang, {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(asOf + "T00:00:00Z"));
  profile.append(
    heading,
    chart,
    earnings,
    node("p", t[13] + " " + fetched + " · TradingView", "external-meta"),
  );
  container.replaceChildren(profile);
}
