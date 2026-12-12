import { companies, locales } from "./copy.js";

const titles = {
  growth: ["Compound growth","複利增長","复利增长"],
  dividend: ["Dividend income","股息收入","股息收入"],
  pe: ["P/E ratio","市盈率","市盈率"],
  margin: ["Profit margin","淨利率","净利率"],
  recovery: ["Loss recovery","回本升幅","回本涨幅"],
  history: ["Historical investment","歷史投資回報","历史投资回报"],
};
const initialValues = {
  principal: 1000, monthly: 50, years: 10, rate: 5, shares: 100, dividend: 2,
  price: 60, eps: 3, revenue: 100, profit: 12, loss: 20,
};
const inputs = {
  principal: ["Initial investment (USD)","初始投資（美元）","初始投资（美元）"],
  monthly: ["Monthly contribution (USD)","每月供款（美元）","每月投入（美元）"],
  years: ["Years","年數","年数"],
  rate: ["Assumed annual return (%)","假設年回報率（%）","假设年回报率（%）"],
  shares: ["Shares held","持股數目","持股数量"],
  dividend: ["Annual dividend per share (USD)","每股全年股息（美元）","每股全年股息（美元）"],
  price: ["Share price (USD)","股價（美元）","股价（美元）"],
  eps: ["Annual earnings per share (USD)","全年每股盈利（美元）","全年每股收益（美元）"],
  revenue: ["Revenue (USD)","營收（美元）","营收（美元）"],
  profit: ["Net income (USD)","淨利潤（美元）","净利润（美元）"],
  loss: ["Loss (%)","跌幅（%）","跌幅（%）"],
};
const fields = {
  growth: ["principal","monthly","years","rate"], dividend: ["shares","dividend"],
  pe: ["price","eps"], margin: ["revenue","profit"], recovery: ["loss"], history: ["principal"],
};
const ranges = {years:[1,50], rate:[-99,100], loss:[0,100]};
const notes = {
  growth: ["The annual return is an assumption. Growth compounds monthly at an equivalent monthly rate, with contributions at month-end. Fees, tax and inflation are excluded.","年回報率是假設值，按等效月回報率每月複利計算，供款於月底投入。未計費用、稅項及通脹。","年回报率是假设值，按等效月回报率每月复利计算，资金于月底投入。未计费用、税项及通胀。"],
  dividend: ["Shares held × assumed annual dividend per share. The estimate is before tax and assumes the dividend stays constant.","持股數目乘以假設的每股全年股息。估算為稅前金額，並假設股息不變。","持股数量乘以假设的每股全年股息。估算为税前金额，并假设股息不变。"],
  pe: ["Share price ÷ earnings per share for the past 12 months. Use the same currency for both inputs.","股價除以過去 12 個月的每股盈利。兩個數值須使用同一貨幣。","股价除以过去 12 个月的每股收益。两个数值须使用同一货币。"],
  margin: ["Net income ÷ revenue for the same period. Enter a negative net income to explore a loss.","淨利潤除以同期營收。輸入負數淨利潤可查看虧損情況。","净利润除以同期营收。输入负数净利润可查看亏损情况。"],
  recovery: ["Start with $100. Divide the amount lost by the balance left to find the gain needed to recover.","以 100 美元起步，把損失金額除以餘額，便可算出回本所需升幅。","以 100 美元起步，把损失金额除以余额，便可算出回本所需涨幅。"],
  history: ["Uses Folio’s stored closing prices and assumes fractional shares. Excludes dividends, fees and taxes. Dates are trading sessions.","使用 Folio 儲存的收市價，假設可購買碎股。未計股息、費用及稅項。可選日期為交易日。","使用 Folio 保存的收盘价，假设可购买零碎股份。未计股息、费用及税项。可选日期为交易日。"],
};
const drafts = new Map();

export function calculators(main, lang, topic, data) {
  const index = locales.indexOf(lang);
  const t = (...versions) => versions[index];
  const kind = Object.hasOwn(titles,topic) ? topic : "growth";
  const values = drafts.get(kind) || {...initialValues, symbol:"AAPL"};
  drafts.set(kind, values);
  const fmt = new Intl.NumberFormat(lang,{maximumFractionDigits:2}).format;
  const usd = new Intl.NumberFormat(lang,{style:"currency",currency:"USD",currencyDisplay:"code",maximumFractionDigits:2}).format;
  const percent = new Intl.NumberFormat(lang,{style:"percent",maximumFractionDigits:2}).format;
  const limited = key => ranges[key] || (["profit","eps"].includes(key) ? [-1e12,1e12] : [0,1e12]);
  const field = key => {
    const [min,max] = limited(key);
    const slider = ["years","loss"].includes(key) ? `<input type="range" data-slider="${key}" aria-label="${inputs[key][index]}" min="${min}" max="${max}" step="1" value="${values[key]}">` : "";
    return `<div><label>${inputs[key][index]}<input type="number" name="${key}" required min="${min}" max="${max}" step="${key === "years" ? 1 : "any"}" value="${values[key]}"></label>${slider}</div>`;
  };
  const symbols = Object.keys(companies).filter(symbol => data[symbol]?.prices?.length);
  const historyInputs = kind !== "history" ? "" : `<label>${t("Company","公司","公司")}<select name="symbol">${symbols.map(s => `<option ${s === values.symbol ? "selected" : ""}>${s}</option>`).join("")}</select></label>
    <label>${t("Buy at close","買入收市日","买入收盘日")}<select name="start"></select></label>
    <label>${t("Value at close","估值收市日","估值收盘日")}<select name="end"></select></label>`;
  main.innerHTML = `<section class="academy"><h1>${t("Calculators","投資計算機","投资计算器")}</h1>
    <div class="calcMenu">${Object.entries(titles).map(([id,label]) => `<a href="#calculators/${id}" ${kind === id ? 'aria-current="page"' : ""}>${label[index]}</a>`).join("")}</div>
    <section class="calcPanel"><h2>${titles[kind][index]}</h2><p>${notes[kind][index]}</p>
    <div class="calcLayout"><form class="calcFields">${fields[kind].map(field).join("")}${historyInputs}</form><div><div role="status" class="calcResult"></div><div class="calcChart"></div></div></div></section></section>`;
  const form = main.querySelector("form");
  const result = main.querySelector(".calcResult");
  const chart = main.querySelector(".calcChart");
  const number = key => form.elements.namedItem(key).valueAsNumber;
  function tradingDates() {
    const prices = data[values.symbol].prices;
    const dates = prices.map(([d]) => d);
    for (const key of ["start","end"]) {
      const valid = key === "end" ? dates.filter(d => d >= values.start) : dates;
      if (!valid.includes(values[key])) values[key] = key === "start" ? valid[0] : valid.at(-1);
      form.elements[key].innerHTML = valid.map(d => `<option ${values[key] === d ? "selected" : ""}>${d}</option>`).join("");
    }
  }
  function show(label, value, detail = "") {
    result.innerHTML = `<span>${label}</span><strong>${value}</strong><small>${detail}</small>`;
  }
  function update() {
    chart.replaceChildren();
    if (!form.checkValidity()) {
      result.textContent = t("Enter a value within each field’s limits.","請在各欄位輸入有效範圍內的數值。","请在各栏输入有效范围内的数值。");
      return;
    }
    switch (kind) {
      case "growth": {
        const years = number("years"), monthly = number("monthly"), start = number("principal");
        const factor = (1 + number("rate") / 100) ** (1/12);
        let balance = start;
        const balances = [start];
        for (let month = 1; month <= years * 12; month++) {
          balance = balance * factor + monthly;
          if (month % 12 === 0) balances.push(balance);
        }
        const contributed = start + years * 12 * monthly;
        show(t("Projected balance","預計結餘","预计余额"),usd(balance),
          t("Contributions","投入本金","投入本金")+" · "+usd(contributed)+"<br>"+t("Growth","累積收益","累计收益")+" · "+usd(balance-contributed));
        const peak = Math.max(1,...balances);
        chart.innerHTML = `<div class="growthBars" aria-hidden="true">${balances.map(v => `<i style="height:${100*v/peak}%" title="${usd(v)}"></i>`).join("")}</div>
          <div class="chartAxis"><span>${t("Start","起點","起点")}</span><span>${t("Year","年","年")} ${years}</span></div>`;
        break;
      }
      case "dividend":
        show(t("Annual dividend income","全年股息收入","全年股息收入"),usd(number("shares") * number("dividend")));
        break;
      case "pe":
        if (number("eps") <= 0) result.textContent = t("P/E is unavailable when earnings per share are zero or negative.","每股盈利為零或負數時，市盈率不適用。","每股收益为零或负数时，市盈率不适用。");
        else show(t("Price-to-earnings ratio","市盈率","市盈率"),fmt(number("price")/number("eps"))+"×");
        break;
      case "margin":
        if (!number("revenue")) result.textContent = t("Enter revenue above zero to calculate a margin.","請輸入大於零的營收以計算淨利率。","请输入大于零的营收以计算净利率。");
        else show(t("Net profit margin","淨利率","净利率"),percent(number("profit")/number("revenue")));
        break;
      case "recovery": {
        const left = 100-number("loss");
        if (!left) result.textContent = t("A total loss leaves no balance to grow. Recovery would require new capital.","全部虧損後結餘為零，須投入新資金才能重新累積。","全部亏损后余额为零，须投入新资金才能重新积累。");
        else show(t("Gain needed to recover","回本所需升幅","回本所需涨幅"),percent(number("loss")/left),t("Remaining balance","餘額","余额")+" · "+usd(left));
        break;
      }
      case "history": {
        const prices = new Map(data[values.symbol].prices);
        const buy = prices.get(values.start), end = prices.get(values.end);
        show(t("Ending value","期末價值","期末价值"),usd(number("principal")*end/buy),
          t("Closing prices","收市價","收盘价")+" · "+usd(buy)+" → "+usd(end)+"<br>"+t("Price change","股價變幅","股价变化")+" · "+percent(end/buy-1));
        break;
      }
    }
  }
  if (kind === "history") tradingDates();
  form.onsubmit = event => event.preventDefault();
  form.oninput = ({target}) => {
    const key = target.dataset.slider || target.name;
    values[key] = target.value;
    if (target.dataset.slider) form.elements[key].value = target.value;
    else if (form.querySelector(`[data-slider="${key}"]`)) form.querySelector(`[data-slider="${key}"]`).value = target.value;
    if (["symbol","start"].includes(key)) tradingDates();
    update();
  };
  update();
}
