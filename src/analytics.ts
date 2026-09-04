import {
  DashboardData, deltaPct, sum, MONTHS, MONTHS_DATIVE, WEEKDAYS_FULL,
} from "./data";

export interface Insight {
  tone: "good" | "bad" | "neutral";
  text: string;
}

export interface Analysis {
  fulfillment: number; // % выполнения плана
  monthYoY: number; // динамика к тому же месяцу прошлого года
  totalDelta: number; // разница факт − прошлый год, шт
  bestDay: { name: string; value: number };
  weakWorkday: { name: string; value: number; plan: number };
  weekendShare: number; // % запросов выходного дня
  avgWorkday: number; // средний поток рабочего дня, шт
  topSegment: { code: string; delta: number; fact: number };
  worstSegment: { code: string; delta: number; fact: number };
  leadDelta: number; // % изменения цены лида (отрицательное = дешевле)
  leadEconomy: number; // экономия на 100 лидов, ₽
  spendYTD: number;
  spendYTDPrev: number;
  spendDelta: number;
  avgMonthlySpend: number;
  reqYTD: number;
  reqYTDPrev: number;
  reqDelta: number;
  effectiveCpl: number; // фактическая цена лида по расходам Директа
  nextDelta: number; // план след. месяца к факту прошлого года
  nextForecast: number; // прогноз факта след. месяца по средней конверсии плана
  bestSpendMonth: { name: string; value: number };
  insights: Insight[];
}

export function analyze(d: DashboardData): Analysis {
  const m = d.month;
  const fulfillment = m.plan ? (m.fact / m.plan) * 100 : 0;
  const monthYoY = deltaPct(m.fact, m.prevYearFact);
  const totalDelta = m.fact - m.prevYearFact;

  let bestI = 0, weakI = 0;
  m.weekFact.forEach((v, i) => {
    if (v > m.weekFact[bestI]) bestI = i;
    if (i < 5 && v < m.weekFact[weakI]) weakI = i;
  });
  const weekendSum = m.weekFact[5] + m.weekFact[6];
  const weekSum = sum(m.weekFact) || 1;
  const weekendShare = (weekendSum / weekSum) * 100;
  const avgWorkday = sum(m.weekFact.slice(0, 5)) / 5;

  const segs = m.segments.map((s) => ({ ...s, delta: deltaPct(s.fact, s.prevYear) }));
  const sorted = [...segs].sort((a, b) => b.delta - a.delta);
  const topSegment = { code: sorted[0].code, delta: sorted[0].delta, fact: sorted[0].fact };
  const worstSegment = { code: sorted[sorted.length - 1].code, delta: sorted[sorted.length - 1].delta, fact: sorted[sorted.length - 1].fact };

  const leadDelta = deltaPct(m.leadPrice, m.leadPricePrevYear);
  const leadEconomy = (m.leadPricePrevYear - m.leadPrice) * 100;

  const upto = d.period.monthIndex + 1;
  const spendYTD = sum(d.spend.cur.slice(0, upto));
  const spendYTDPrev = sum(d.spend.prev.slice(0, upto));
  const spendDelta = deltaPct(spendYTD, spendYTDPrev);
  const avgMonthlySpend = spendYTD / upto;

  const reqYTD = sum(d.requestsYear.cur.slice(0, upto));
  const reqYTDPrev = sum(d.requestsYear.prev.slice(0, upto));
  const reqDelta = deltaPct(reqYTD, reqYTDPrev);

  const effectiveCpl = m.fact ? (spendYTD * 1_000_000 * (upto > 0 ? 1 / upto : 0)) / m.fact : 0;

  const nextDelta = deltaPct(d.nextMonth.plan, d.nextMonth.prevYearFact);
  const nextForecast = Math.round(d.nextMonth.plan * (fulfillment / 100));

  let bestSpendI = 0;
  d.spend.prev.forEach((v, i) => { if (v > d.spend.prev[bestSpendI]) bestSpendI = i; });

  const insights: Insight[] = [];
  insights.push(
    fulfillment >= 100
      ? { tone: "good", text: `План месяца перевыполнен: ${fulfillment.toFixed(1)}% при плане ${m.plan.toLocaleString("ru-RU")} запросов.` }
      : fulfillment >= 90
        ? { tone: "neutral", text: `План месяца выполнен на ${fulfillment.toFixed(1)}% — недобор ${(m.plan - m.fact).toLocaleString("ru-RU")} запросов.` }
        : { tone: "bad", text: `План месяца под угрозой: выполнено лишь ${fulfillment.toFixed(1)}%.` }
  );
  insights.push(
    monthYoY >= 0
      ? { tone: "good", text: `К ${MONTHS_DATIVE[d.period.monthIndex]} прошлого года поток запросов вырос на ${monthYoY.toFixed(1)}% (+${totalDelta.toLocaleString("ru-RU")} шт).` }
      : { tone: "bad", text: `К ${MONTHS_DATIVE[d.period.monthIndex]} прошлого года поток запросов снизился на ${Math.abs(monthYoY).toFixed(1)}% (${totalDelta.toLocaleString("ru-RU")} шт).` }
  );
  insights.push({
    tone: topSegment.delta > 0 ? "good" : "bad",
    text: `Драйвер роста — сегмент «${topSegment.code}»: ${topSegment.delta > 0 ? "+" : ""}${topSegment.delta.toFixed(1)}% г/г.`,
  });
  if (worstSegment.code !== topSegment.code) {
    insights.push({
      tone: worstSegment.delta < 5 ? "bad" : "neutral",
      text: `Самая слабая динамика у «${worstSegment.code}»: ${worstSegment.delta > 0 ? "+" : ""}${worstSegment.delta.toFixed(1)}% г/г — стоит усилить кампании.`,
    });
  }
  insights.push({
    tone: "neutral",
    text: `Пик активности — ${WEEKDAYS_FULL[bestI].toLowerCase()}: ${m.weekFact[bestI]} зап./день. Средний поток рабочего дня — ${Math.round(avgWorkday)} шт, слабее всех ${WEEKDAYS_FULL[weakI].toLowerCase()} (${m.weekFact[weakI]} шт/день) — туда стоит усилить ретаргетинг.`,
  });
  insights.push(
    leadDelta <= 0
      ? { tone: "good", text: `Лид подешевел на ${Math.abs(leadDelta).toFixed(1)}% г/г — экономия ≈ ${(leadEconomy / 1000).toFixed(0)} тыс. ₽ на каждые 100 лидов.` }
      : { tone: "bad", text: `Лид подорожал на ${leadDelta.toFixed(1)}% г/г — необходимо продолжить оптимизацию кампаний.` }
  );
  insights.push(
    spendDelta <= 0
      ? { tone: "good", text: `Расходы Директа за ${upto} мес: ${spendYTD.toFixed(2).replace(".", ",")} млн ₽ (${spendDelta.toFixed(1)}% г/г) при росте запросов ${reqDelta.toFixed(1)}%.` }
      : { tone: "neutral", text: `Расходы Директа выросли на ${spendDelta.toFixed(1)}% г/г — проверьте эффективность масштабирования.` }
  );
  insights.push({
    tone: nextDelta >= 0 ? "good" : "bad",
    text: `План на следующий месяц амбициозен: ${nextDelta > 0 ? "+" : ""}${nextDelta.toFixed(1)}% к факту прошлого года. Прогноз факта при текущей дисциплине — ${nextForecast.toLocaleString("ru-RU")} шт.`,
  });

  return {
    fulfillment, monthYoY, totalDelta,
    bestDay: { name: WEEKDAYS_FULL[bestI], value: m.weekFact[bestI] },
    weakWorkday: { name: WEEKDAYS_FULL[weakI], value: m.weekFact[weakI], plan: m.weekPlan[weakI] },
    weekendShare, avgWorkday, topSegment, worstSegment,
    leadDelta, leadEconomy,
    spendYTD, spendYTDPrev, spendDelta, avgMonthlySpend,
    reqYTD, reqYTDPrev, reqDelta, effectiveCpl,
    nextDelta, nextForecast,
    bestSpendMonth: { name: MONTHS[bestSpendI], value: d.spend.prev[bestSpendI] },
    insights,
  };
}
