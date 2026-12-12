import { learningCentre } from "./learning.js";
import { calculators } from "./calculators.js";
import { insight, comparison } from "./research.js";
import { earningsCall } from "./earnings-call.js";
import { companyFacts } from "./company-facts.js";
import { companies, locales, t } from "./copy.js";
import {
  searchCompanies,
  lookupCompany,
  mountExternalProfile,
} from "./discovery.js";

const main = document.querySelector("#main");
function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem("folio." + key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function write(key, value) {
  try {
    localStorage.setItem("folio." + key, JSON.stringify(value));
  } catch {}
}
let lang = read("language", "en");
if (!locales.includes(lang)) lang = "en";
let saved = read("watchlist", []);
if (!Array.isArray(saved)) saved = [];
let data = {},
  filter = "all",
  range = 3,
  version = 0,
  searchVersion = 0;
const tr = (k) => t(k, lang),
  loc = (a) => a[locales.indexOf(lang)];
const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const paths = {
  learn: '<path d="M3 5q4-2 9 1 5-3 9-1v13q-4-2-9 1-5-3-9-1zM12 6v13"/>',
  calculators: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M8 7h8M8 12h2m4 0h2m-8 4h2m4 0h2"/>',
  compare: '<path d="M3 20h18M6 16v-6h4v6zm8 0V4h4v12z"/>',
  explore: '<circle cx="12" cy="12" r="9"/><path d="m16 8-3 5-5 3 3-5z"/>',
  saved: '<path d="M6 4h12v16l-6-4-6 4z"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  filter:
    '<path d="M3 7h11m4 0h3M3 17h3m4 0h11"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
};
const icon = (k) =>
  '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  paths[k] +
  "</svg>";
const date = (d) =>
  new Intl.DateTimeFormat(lang, {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(d + "T12:00:00Z"));
const money = (n, compact = false) =>
  n == null
    ? "—"
    : new Intl.NumberFormat(lang, {
        style: "currency",
        currency: "USD",
        currencyDisplay: "narrowSymbol",
        notation: compact ? "compact" : "standard",
        maximumFractionDigits: 2,
        minimumFractionDigits: compact ? 0 : 2,
      }).format(n);
const pct = (n) =>
  new Intl.NumberFormat(lang, {
    style: "percent",
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
    signDisplay: "exceptZero",
  }).format(n);
const route = (s) => "#stock/" + encodeURIComponent(s);
function logo(s) {
  const c = companies[s];
  return (
    '<span class="logo ' +
    esc(s.toLowerCase()) +
    '">' +
    (c?.[1]
      ? '<img alt="" src="./assets/' + c[1] + '.svg">'
      : esc(s === "AMZN" ? "a" : s[0])) +
    "</span>"
  );
}
function book(s) {
  const on = saved.includes(s),
    label = esc(tr(on ? "remove" : "save"));
  return (
    '<button type="button" class="book ' +
    (on ? "on" : "") +
    '" data-save="' +
    esc(s) +
    '" aria-pressed="' +
    on +
    '" aria-label="' +
    label +
    " · " +
    esc(s) +
    '" title="' +
    label +
    '">' +
    icon("saved") +
    "</button>"
  );
}
function nav(isSaved, comparing, section) {
  document.querySelector("#nav").innerHTML = [
    ["explore", "#", !isSaved && !comparing && !section],
    ["compare", comparing ? location.hash : "#compare", comparing],
    ["learn", "#learn", section === "learn"],
    ["calculators", "#calculators", section === "calculators"],
    ["saved", "#watchlist", isSaved],
  ]
    .map(
      ([k, h, a]) =>
        '<a href="' +
        esc(h) +
        '" class="' +
        (a ? "active" : "") +
        '" ' +
        (a ? 'aria-current="page"' : "") +
        ">" +
        icon(k) +
        tr(k) +
        "</a>",
    )
    .join("");
  document.documentElement.lang = lang;
  syncLanguagePicker();
  document.querySelector("#foot").textContent = tr("education");
}
function points(prices, w, h, pad) {
  const nums = prices.map((p) => p[1]),
    min = Math.min(...nums),
    max = Math.max(...nums),
    span = max - min || 1;
  return prices
    .map((p, i) =>
      [
        pad + (i * (w - pad * 2)) / Math.max(1, prices.length - 1),
        pad + ((max - p[1]) / span) * (h - pad * 2),
      ]
        .map((n) => n.toFixed(2))
        .join(","),
    )
    .join(" ");
}
function spark(prices, s) {
  const p = prices.slice(-22),
    line = points(p, 125, 48, 3),
    color = p.at(-1)[1] >= p[0][1] ? "#408f79" : "#aa7185";
  return (
    '<svg class="spark" viewBox="0 0 125 48" role="img" aria-label="' +
    tr("lastMonth") +
    '"><defs><linearGradient id="g' +
    s +
    '" x2="0" y2="1"><stop stop-color="' +
    color +
    '" stop-opacity=".19"/><stop offset="1" stop-color="' +
    color +
    '" stop-opacity=".01"/></linearGradient></defs><polygon points="3,48 ' +
    line +
    ' 122,48" fill="url(#g' +
    s +
    ')"/><polyline fill="none" stroke="' +
    color +
    '" stroke-width="1.8" stroke-linejoin="round" points="' +
    line +
    '"/></svg>'
  );
}
function card(s) {
  const [name, , sector] = companies[s],
    prices = data[s]?.prices;
  if (!prices?.length) return "";
  const [d, n] = prices.at(-1),
    previous = prices.at(-2)?.[1] ?? n,
    change = n / previous - 1;
  return (
    '<article class="card"><div class="identity">' +
    logo(s) +
    '<div><h3><a class="cardLink" href="' +
    route(s) +
    '">' +
    esc(name) +
    '</a></h3><div class="ticker">' +
    esc(s) +
    "</div></div>" +
    book(s) +
    '</div><div class="numbers"><div><div class="amount">' +
    money(n) +
    '</div><div class="change"><b class="' +
    (change >= 0 ? "up" : "down") +
    '">' +
    pct(change) +
    "</b> · " +
    tr("day") +
    "</div></div>" +
    spark(prices, s) +
    '</div><div class="cardbottom"><span class="sector">' +
    tr(sector) +
    '</span><time datetime="' +
    d +
    '">' +
    date(d) +
    "</time></div></article>"
  );
}
function searchBox() {
  return (
    '<div class="searchwrap"><div class="searchbox">' +
    icon("search") +
    '<input id="query" type="search" role="combobox" aria-label="' +
    tr("search") +
    '" aria-controls="suggest" aria-expanded="false" aria-autocomplete="list" autocomplete="off" placeholder="' +
    tr("search") +
    '"><kbd class="key">/</kbd></div><div class="suggest" role="listbox" id="suggest"></div></div>'
  );
}
function bindSearch(select = route, exclude = []) {
  const q = document.querySelector("#query"),
    box = document.querySelector("#suggest");
  let matches = [],
    active = -1;
  function hide() {
    searchVersion++;
    box.innerHTML = "";
    q.setAttribute("aria-expanded", "false");
    q.removeAttribute("aria-activedescendant");
    matches = [];
    active = -1;
  }
  async function search() {
    hide();
    const value = q.value.trim();
    if (!value.length) return;
    const id = searchVersion;
    box.innerHTML = "<div>" + tr("loading") + "</div>";
    q.setAttribute("aria-expanded", "true");
    try {
      const results = await searchCompanies(value, lang);
      if (id !== searchVersion) return;
      matches = results.filter(m => !exclude.includes(m.symbol)).slice(0, 7);
      box.innerHTML = matches.length
        ? matches
            .map(
              (m, i) =>
                '<div class="option" role="option" aria-selected="false" id="result' +
                i +
                '" data-index="' +
                i +
                '"><b>' +
                esc(m.symbol) +
                "</b><span>" +
                esc(m.name) +
                "</span><small>" +
                esc(m.exchange) +
                "</small></div>",
            )
            .join("")
        : "<div>" + tr("no") + "</div>";
    } catch {
      if (id === searchVersion)
        box.innerHTML = "<div>" + tr("failed") + "</div>";
    }
  }
  q.oninput = search;
  q.onfocus = search;
  q.onblur = () => setTimeout(hide, 140);
  function choose(i) {
    if (matches[i]) location.hash = select(matches[i].symbol);
  }
  box.onmousedown = (e) => e.preventDefault();
  box.onclick = (e) => {
    const opt = e.target.closest("[data-index]");
    if (opt) choose(Number(opt.dataset.index));
  };
  q.onkeydown = (e) => {
    if (e.key === "Escape") {
      hide();
      return;
    }
    if (!matches.length) return;
    if (e.key === "Enter") {
      e.preventDefault();
      choose(Math.max(active, 0));
      return;
    }
    if (!["ArrowDown", "ArrowUp"].includes(e.key)) return;
    e.preventDefault();
    active =
      active === -1
        ? e.key === "ArrowDown"
          ? 0
          : matches.length - 1
        : (active + (e.key === "ArrowDown" ? 1 : -1) + matches.length) %
          matches.length;
    box.querySelectorAll(".option").forEach((el, i) => {
      el.classList.toggle("active", i === active);
      el.setAttribute("aria-selected", String(i === active));
    });
    q.setAttribute("aria-activedescendant", "result" + active);
  };
}
function home() {
  main.innerHTML =
    '<section class="hero"><img class="heroArt" alt="" src="./assets/market.svg"><h1>' +
    tr("hero") +
    "<br><em>" +
    tr("accent") +
    "</em></h1><p>" +
    tr("intro") +
    "</p>" +
    searchBox() +
    '<div class="tries">' +
    tr("try") +
    ["AAPL", "NVDA", "MSFT"]
      .map((s) => '<a href="' + route(s) + '">' + s + "</a>")
      .join("") +
    '</div></section><section><div class="sectionhead"><div><h2>' +
    tr("featured") +
    "</h2><p>" +
    tr("browse") +
    '</p></div><label class="filter">' +
    icon("filter") +
    '<select id="industry" aria-label="' +
    tr("industry") +
    '">' +
    ["all", "tech", "comm", "consumer"]
      .map(
        (k) =>
          '<option value="' +
          k +
          '" ' +
          (filter === k ? "selected" : "") +
          ">" +
          tr(k) +
          "</option>",
      )
      .join("") +
    '</select></label></div><div class="grid" id="cards"></div></section>';
  const cards = () =>
    (document.querySelector("#cards").innerHTML = Object.keys(companies)
      .filter((s) => filter === "all" || companies[s][2] === filter)
      .map(card)
      .join(""));
  cards();
  document.querySelector("#industry").onchange = (e) => {
    filter = e.target.value;
    cards();
  };
  bindSearch();
}
const crumb = () =>
  '<div class="crumb"><a href="#">' + tr("explore") + "</a> &nbsp;/&nbsp; ";
function title(s, name) {
  return (
    '<div class="detailTitle">' +
    logo(s) +
    '<div><div class="ticker">' +
    esc(s) +
    "</div><h1>" +
    esc(name) +
    "</h1></div>" +
    book(s) +
    '<a class="compareLink" href="#compare/' + encodeURIComponent(s) + '">' + icon("compare") + tr("compare") + "</a></div>"
  );
}
function chart(s) {
  const all = data[s].prices,
    last = all.at(-1),
    cut = new Date(last[0] + "T12:00Z");
  cut.setUTCMonth(cut.getUTCMonth() - range);
  const p = all.filter(([d]) => d >= cut.toISOString().slice(0, 10)),
    n = last[1],
    change = n / p[0][1] - 1;
  const line = points(p, 570, 168, 8),
    nums = p.map((x) => x[1]),
    min = Math.min(...nums),
    max = Math.max(...nums);
  const grid = [0, 0.5, 1]
    .map(
      (f) =>
        '<line x1="8" x2="562" y1="' +
        (8 + 152 * f) +
        '" y2="' +
        (8 + 152 * f) +
        '" stroke="#e3e1ec" stroke-dasharray="3 5"/><text x="574" y="' +
        (12 + 152 * f) +
        '">' +
        Math.round(max - (max - min) * f) +
        "</text>",
    )
    .join("");
  return (
    '<div class="charthead"><h2>' +
    tr("price") +
    '</h2><div class="ranges">' +
    [1, 3, 6, 12]
      .map(
        (m) =>
          '<button class="' +
          (range === m ? "on" : "") +
          '" aria-pressed="' +
          (range === m) +
          '" data-range="' +
          m +
          '">' +
          (m === 12 ? "1" + tr("year") : m + tr("months")) +
          "</button>",
      )
      .join("") +
    '</div></div><div class="detailPrice">' +
    money(n) +
    ' <small class="ticker">' +
    tr("usd") +
    '</small></div><div class="change"><b class="' +
    (change >= 0 ? "up" : "down") +
    '">' +
    pct(change) +
    "</b> · " +
    tr("chg") +
    '</div><svg class="chartsvg" role="img" aria-label="' +
    tr("price") +
    " " +
    esc(s) +
    " " +
    date(p[0][0]) +
    " – " +
    date(last[0]) +
    '" viewBox="0 -15 625 200">' +
    grid +
    '<defs><linearGradient id="chartFill" x2="0" y2="1"><stop stop-color="#8665e5" stop-opacity=".26"/><stop offset="1" stop-color="#8665e5" stop-opacity=".01"/></linearGradient></defs><polygon points="8,168 ' +
    line +
    ' 562,168" fill="url(#chartFill)"/><polyline points="' +
    line +
    '" fill="none" stroke="#7655cc" stroke-width="2.4" stroke-linejoin="round"/></svg><div class="periods footnote"><span>' +
    date(p[0][0]) +
    " – " +
    date(last[0]) +
    "</span>" +
    link(data[s].priceSource, tr("priceSource")) +
    "</div>"
  );
}
function link(url, text) {
  return (
    '<a class="source" href="' +
    esc(url) +
    '" target="_blank" rel="noopener noreferrer">' +
    esc(text) +
    "</a>"
  );
}
function detail(s) {
  const c = companies[s],
    e = data[s].earnings;
  main.innerHTML =
    crumb() +
    s +
    "</div>" +
    title(s, c[0]) +
    '<div class="detailGrid"><section class="panel" id="priceChart">' +
    chart(s) +
    '</section><section class="panel"><h2>' +
    tr("about") +
    "</h2><p>" +
    loc(c[4]) +
    '</p><div class="facts"><span class="footnote">' +
    tr("industry") +
    "</span><strong>" +
    loc(c[3]) +
    '</strong></div></section></div><div class="sectionhead"><div><h2>' +
    tr("earn") +
    "</h2><p>" +
    tr("quarter") +
    " " +
    date(e.end) +
    '</p></div></div>' +
    insight(e, lang) +
    '<section class="earnGrid">' +
    ["revenue", "netIncome", "eps"]
      .map(
        (k, i) =>
          '<article class="panel"><h3>' +
          tr(k) +
          '</h3><div class="amount">' +
          money(e[k], i < 2) +
          "</div><p>" +
          tr(["revDef", "netDef", "epsDef"][i]) +
          '</p><div class="footnote">' +
          tr("prior") +
          " · " +
          money(e[k + "Prior"], i < 2) +
          "</div></article>",
      )
      .join("") +
    '</section><div class="periods footnote"><span>' +
    tr("filingDate") +
    " " +
    date(e.filed) +
    "</span>" +
    link(e.source, tr("source")) +
    "</div>";
}
async function watch(id) {
  main.innerHTML =
    '<div class="sectionhead"><div><h1 class="pageheading">' +
    tr("saved") +
    "</h1><p>" +
    tr("watchSub") +
    '</p></div></div><div class="grid"></div>';
  const contents = await Promise.all(
    saved.map(async (s) => {
      if (companies[s]) return card(s);
      const c = await lookupCompany(s, lang);
      return (
        '<article class="card"><div class="identity">' +
        logo(s) +
        '<div><h3><a class="cardLink" href="' +
        route(s) +
        '">' +
        esc(c?.name ?? s) +
        '</a></h3><span class="ticker">' +
        esc(s) +
        "</span></div>" +
        book(s) +
        "</div></article>"
      );
    }),
  );
  if (version === id) {
    if (contents.length)
      main.querySelector(".grid").innerHTML = contents.join("");
    else
      main.insertAdjacentHTML(
        "beforeend",
        '<div class="empty panel">' + tr("empty") + "</div>",
      );
  }
}
async function render() {
  const id = ++version;
  try {
    await renderPage(id);
  } catch {
    if (id === version) main.textContent = tr("failed");
  }
}
async function renderPage(id) {
  searchVersion++;
  const hash = location.hash.slice(1),
    s = hash.startsWith("stock/")
      ? decodeURIComponent(hash.slice(6)).toUpperCase()
      : "";
  const comparing = hash === "compare" || hash.startsWith("compare/");
  const [section, topic] = hash.split("/");
  const educational = ["learn", "calculators"].includes(section);
  nav(hash === "watchlist", comparing, educational ? section : "");
  if (educational) {
    document.title = tr(section) + " · Folio";
    if (section === "learn") learningCentre(main, lang, topic, read, write);
    else calculators(main, lang, topic, data);
    return;
  }
  if (comparing) {
    document.title = tr("compare") + " · Folio";
    const symbols = hash === "compare" ? ["AAPL","MSFT","NVDA"] :
      [...new Set(hash.split("/").slice(1, 5).map(x => decodeURIComponent(x).toUpperCase()))];
    const results = await Promise.all(symbols.map(lookupCompany));
    if (id !== version) return;
    const rows = results.filter((c,i) => c && c.symbol === symbols[i]);
    const chosen = rows.map(c => c.symbol);
    const add = symbol => "#compare/" + [...chosen, symbol].map(encodeURIComponent).join("/");
    main.innerHTML = comparison(rows, {lang, data, esc, logo, searchBox, add, tr, date, route});
    if (chosen.length < 4) bindSearch(add, chosen);
    return;
  }
  document.title =
    (s ? s + " · " : hash === "watchlist" ? tr("saved") + " · " : "") + "Folio";
  if (hash === "watchlist") return watch(id);
  if (!s) return home();
  if (companies[s] && data[s]) {
    detail(s);
    try {
      const company = await lookupCompany(s, lang);
      if (id === version && company) main.append(companyFacts(company, lang));
    } catch {
      if (id === version)
        main.append(
          Object.assign(document.createElement("p"), {
            textContent: tr("failed"),
            className: "footnote",
          }),
        );
    }
    if (id === version) main.append(earningsCall(lang));
    return;
  }
  main.innerHTML = "<p>" + tr("loading") + "</p>";
  const c = await lookupCompany(s, lang);
  if (id !== version) return;
  if (!c) {
    main.innerHTML = crumb() + esc(s) + "</div><h1>" + tr("unknown") + "</h1>";
    return;
  }
  main.innerHTML =
    crumb() +
    esc(s) +
    "</div>" +
    title(s, c.name) +
    '<div id="external"></div>';
  mountExternalProfile(document.querySelector("#external"), c, lang);
  main.insertAdjacentHTML("beforeend", insight({revenue:c.revenue, netIncome:c.income}, lang, c.facts));
  main.append(companyFacts(c, lang), earningsCall(lang));
}
main.addEventListener("click", (e) => {
  const b = e.target.closest("[data-save]");
  if (b) {
    const s = b.dataset.save;
    saved = saved.includes(s) ? saved.filter((x) => x !== s) : [...saved, s];
    write("watchlist", saved);
    if (location.hash === "#watchlist") render();
    else {
      b.outerHTML = book(s);
      main.querySelector('[data-save="' + CSS.escape(s) + '"]')?.focus();
    }
    return;
  }
  const r = e.target.closest("[data-range]");
  if (r) {
    range = Number(r.dataset.range);
    document.querySelector("#priceChart").innerHTML = chart(
      decodeURIComponent(location.hash.slice(7)).toUpperCase(),
    );
    document.querySelector('[data-range="' + range + '"]').focus();
  }
});
const languageButton = document.querySelector("#language");
const languageOptions = document.querySelector("#language-options");
const choices = [...languageOptions.querySelectorAll("button")];
function syncLanguagePicker() {
  const index = locales.indexOf(lang);
  document.querySelector("#language-code").textContent = ["EN", "繁", "简"][
    index
  ];
  languageButton.setAttribute(
    "aria-label",
    ["Language", "語言", "语言"][index] + " · " + choices[index].textContent.trim(),
  );
  choices.forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.locale === lang)),
  );
}
function toggleLanguages(open, restoreFocus = false) {
  languageOptions.hidden = !open;
  languageButton.setAttribute("aria-expanded", String(open));
  if (open) choices[locales.indexOf(lang)].focus();
  else if (restoreFocus) languageButton.focus();
}
languageButton.onclick = () => toggleLanguages(languageOptions.hidden);
languageOptions.onclick = (event) => {
  const option = event.target.closest("[data-locale]");
  if (!option) return;
  lang = option.dataset.locale;
  write("language", lang);
  toggleLanguages(false, true);
  render();
};
const picker = languageButton.parentElement;
picker.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !languageOptions.hidden) {
    event.preventDefault();
    toggleLanguages(false, true);
  }
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
  event.preventDefault();
  if (languageOptions.hidden) return toggleLanguages(true);
  const direction = event.key === "ArrowDown" ? 1 : -1;
  choices[
    (choices.indexOf(document.activeElement) + direction + choices.length) %
      choices.length
  ].focus();
});
document.addEventListener("pointerdown", (event) => {
  if (!picker.contains(event.target)) toggleLanguages(false);
});
// Safari can blur a button before dispatching a click on the next choice.
// Dismiss on focus entering another control or on a pointer press outside.
document.addEventListener("focusin", (event) => {
  if (!picker.contains(event.target)) toggleLanguages(false);
});
window.addEventListener("hashchange", () => {
  range = 3;
  render();
  window.scrollTo(0, 0);
});
window.addEventListener("keydown", (e) => {
  if (
    e.key === "/" &&
    !e.metaKey &&
    !e.ctrlKey &&
    !["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement.tagName)
  ) {
    const q = document.querySelector("#query");
    if (q) {
      e.preventDefault();
      q.focus();
    }
  }
});
try {
  const response = await fetch("./data/stocks.json");
  if (!response.ok) throw Error();
  data = await response.json();
  await render();
} catch {
  main.textContent = tr("failed");
}
