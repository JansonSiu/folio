import { locales } from "./copy.js";

const lessons = [
  {
    id: "ownership", tool: "history",
    title: ["What does a share buy?", "一股股票代表甚麼？", "一股股票代表什么？"],
    text: ["A share gives you a small ownership stake in a business. Multiply the share price by the number of shares outstanding to estimate the market value of its equity.",
      "每股股票代表公司的一小部分擁有權。把股價乘以已發行股數，就能估算公司所有股份的市值。",
      "每股股票代表公司的一小部分所有权。把股价乘以已发行股数，就能估算公司所有股份的市值。"],
    example: ["Birch has 10 million shares at $5 each. Cedar has 1 million shares at $20 each. Birch has the lower share price and the larger market cap ($50 million).",
      "甲公司有 1,000 萬股，每股 5 元。乙公司有 100 萬股，每股 20 元。甲公司股價較低，市值卻較高，為 5,000 萬元。",
      "甲公司有 1,000 万股，每股 5 元。乙公司有 100 万股，每股 20 元。甲公司股价较低，市值却较高，为 5,000 万元。"],
    question: ["If Cedar’s share price doubles and its share count stays the same, what is its market cap?", "若乙公司股價翻倍，股數不變，市值是多少？", "若乙公司股价翻倍，股数不变，市值是多少？"],
    answers: [["$20 million","2,000 萬元","2,000 万元"],["$40 million","4,000 萬元","4,000 万元"]],
    correct: 1, why: ["1 million shares × $40 per share = $40 million.","100 萬股 × 每股 40 元 = 4,000 萬元。","100 万股 × 每股 40 元 = 4,000 万元。"],
  },
  {
    id: "earnings", tool: "margin",
    title: ["Follow sales through to profit","從營收看盈利","从营收看利润"],
    text: ["Revenue records sales. Net income is what remains after expenses and taxes. Divide net income by revenue to find the share of each sale that becomes profit.",
      "營收記錄銷售所得。扣除開支和稅項後，餘額就是淨利潤。把淨利潤除以營收，就知道每元營收有多少成為盈利。",
      "营收记录销售所得。扣除开支和税项后，余额就是净利润。把净利润除以营收，就知道每元营收有多少成为利润。"],
    example: ["A shop earns $12 on $100 of sales in one quarter. A year later it earns $12 on $150 of sales. Its margin fell from 12% to 8%. Compare costs in the two income statements to investigate why.",
      "某店一季營收 100 元，盈利 12 元。翌年同期營收增至 150 元，盈利仍是 12 元。淨利率由 12% 降至 8%，可比較兩期損益表的成本找出原因。",
      "某店一季营收 100 元，盈利 12 元。次年同期营收增至 150 元，利润仍是 12 元。净利率由 12% 降至 8%，可比较两期利润表的成本找出原因。"],
    question: ["How much profit did the shop keep per $100 of sales in the later quarter?","後一季每 100 元營收帶來多少盈利？","后一季每 100 元营收带来多少利润？"],
    answers: [["$8","8 元","8 元"],["$12","12 元","12 元"]], correct: 0,
    why: ["$12 ÷ $150 × $100 = $8.","12 ÷ 150 × 100 = 8 元。","12 ÷ 150 × 100 = 8 元。"],
  },
  {
    id: "valuation", tool: "pe",
    title: ["Read a P/E ratio","理解市盈率","理解市盈率"],
    text: ["Divide a stock’s price by its earnings per share over the past year. A P/E of 20 means investors pay $20 for each $1 of those earnings. Consider growth, risk and unusual items when comparing peers.",
      "把股價除以過去一年的每股盈利。市盈率為 20 倍，表示投資者為每 1 元盈利支付 20 元。比較同業時，也要考慮增長、風險和特殊項目。",
      "把股价除以过去一年的每股收益。市盈率为 20 倍，表示投资者为每 1 元收益支付 20 元。比较同行时，也要考虑增长、风险和特殊项目。"],
    example: ["At $60 a share and $3 earnings per share, P/E is 20. If earnings rise while the price stays at $60, the multiple falls.","股價 60 元、每股盈利 3 元，市盈率就是 20 倍。若股價維持 60 元而盈利上升，市盈率便會下降。","股价 60 元、每股收益 3 元，市盈率就是 20 倍。若股价维持 60 元而收益上升，市盈率便会下降。"],
    question: ["At $60 a share and $4 earnings per share, what is the P/E?","股價 60 元、每股盈利 4 元，市盈率是多少？","股价 60 元、每股收益 4 元，市盈率是多少？"],
    answers: [["15×","15 倍","15 倍"],["20×","20 倍","20 倍"]], correct: 0,
    why: ["$60 ÷ $4 = 15.","60 ÷ 4 = 15。","60 ÷ 4 = 15。"],
  },
  {
    id: "growth", tool: "growth",
    title: ["See compounding at work","了解複利效應","了解复利效应"],
    text: ["When gains stay invested, later returns apply to the original amount and earlier gains. A constant rate helps you explore the arithmetic. Actual stock returns vary.","把收益留在投資中，往後的回報便會同時來自本金和累積收益。固定回報率方便理解計算，實際股票回報會波動。","把收益留在投资中，往后的回报便会同时来自本金和累积收益。固定回报率方便理解计算，实际股票回报会波动。"],
    example: ["At an assumed 10% annual return, $100 grows to $110 after one year. A second 10% gain applies to $110.","假設每年回報 10%，100 元一年後增至 110 元。第二年的 10% 回報以 110 元計算。","假设每年回报 10%，100 元一年后增至 110 元。第二年的 10% 回报以 110 元计算。"],
    question: ["What is the balance after the second year, with no deposits or fees?","沒有額外供款或費用，第二年末的結餘是多少？","没有额外投入或费用，第二年末的余额是多少？"],
    answers: [["$120","120 元","120 元"],["$121","121 元","121 元"]], correct: 1,
    why: ["$110 × 1.10 = $121.","110 × 1.10 = 121 元。","110 × 1.10 = 121 元。"],
  },
  {
    id: "risk", tool: "recovery",
    title: ["Understand losses and recovery","理解虧損與回本","理解亏损与回本"],
    text: ["After a decline, each percentage point of gain applies to a smaller balance. Holding businesses with different sources of revenue can reduce exposure to any one company, although a broad market decline can still affect them together.",
      "下跌後，每個百分點的升幅都以較小的結餘計算。持有收入來源不同的公司可減低個別公司的影響，但整體市場下跌仍可能波及多家公司。",
      "下跌后，每个百分点的涨幅都以较小的余额计算。持有收入来源不同的公司可降低单一公司的影响，但整体市场下跌仍可能波及多家公司。"],
    example: ["A $100 holding falls 20%, leaving $80. A 20% rebound adds $16, bringing it to $96.","100 元的持倉下跌 20% 後剩下 80 元。隨後反彈 20% 只增加 16 元，總值為 96 元。","100 元的持仓下跌 20% 后剩下 80 元。随后反弹 20% 只增加 16 元，总值为 96 元。"],
    question: ["Which gain takes $80 back to $100?","80 元要升多少才能回到 100 元？","80 元要涨多少才能回到 100 元？"],
    answers: [["25%","25%","25%"],["20%","20%","20%"]], correct: 0,
    why: ["The $20 shortfall is 25% of the remaining $80.","差額 20 元佔餘下 80 元的 25%。","差额 20 元占余下 80 元的 25%。"],
  },
];

export function learningCentre(main, lang, topic, read, write) {
  const index = locales.indexOf(lang);
  const t = (...versions) => versions[index];
  const stored = read("lessons", []);
  const completed = new Set(lessons.filter(l => Array.isArray(stored) && stored.includes(l.id)).map(l => l.id));
  const current = lessons.find(l => l.id === topic);
  const heading = t("Learning centre","學習中心","学习中心");
  if (!current) {
    const next = lessons.find(l => !completed.has(l.id)) || lessons[0];
    main.innerHTML = `<section class="academy"><div class="studyHero"><div><h1>${heading}</h1>
      <p>${t("Start with a share, then learn to read earnings, value a business and understand risk.","從一股股票開始，逐步學會閱讀財報、衡量估值和理解風險。","从一股股票开始，逐步学会阅读财报、衡量估值和理解风险。")}</p>
      <a class="studyButton" href="#learn/${next.id}">${completed.size === lessons.length ? t("Review lessons","重溫課程","复习课程") : completed.size ? t("Continue learning","繼續學習","继续学习") : t("Start learning","開始學習","开始学习")} →</a></div>
      <label>${t("Your progress","學習進度","学习进度")}<strong>${completed.size} / ${lessons.length}</strong><progress max="${lessons.length}" value="${completed.size}"></progress></label></div>
      <div class="lessonList">${lessons.map((lesson,i) => `<a href="#learn/${lesson.id}"><span class="lessonNo">${String(i+1).padStart(2,"0")}</span><strong>${lesson.title[index]}</strong><span>${completed.has(lesson.id) ? t("Completed ✓","已完成 ✓","已完成 ✓") : "→"}</span></a>`).join("")}</div></section>`;
    return;
  }
  const next = lessons[lessons.indexOf(current)+1];
  main.innerHTML = `<article class="academy lesson"><a class="source" href="#learn">← ${heading}</a>
    <h1>${current.title[index]}</h1><p>${current.text[index]}</p><blockquote>${current.example[index]}</blockquote>
    <section class="quiz"><h2>${current.question[index]}</h2><div>${current.answers.map((answer,i) => `<button type="button" data-answer="${i}">${answer[index]}</button>`).join("")}</div>
    <p role="status"></p></section><div class="studyLinks"><a href="#calculators/${current.tool}">${t("Try the calculator","試用計算機","试用计算器")} →</a>
    <a href="${next ? "#learn/"+next.id : "#learn"}">${next ? t("Next lesson","下一課","下一课") : heading} →</a></div></article>`;
  main.querySelectorAll("[data-answer]").forEach(button => button.onclick = () => {
    const correct = Number(button.dataset.answer) === current.correct;
    main.querySelectorAll("[data-answer]").forEach(b => b.removeAttribute("data-result"));
    button.dataset.result = correct ? "correct" : "retry";
    main.querySelector('[role="status"]').textContent = (correct ? t("Correct. ","答對了。","答对了。") : t("Try again. ","再試一次。","再试一次。")) + current.why[index];
    if (correct) {
      completed.add(current.id);
      write("lessons",[...completed]);
    }
  });
}
