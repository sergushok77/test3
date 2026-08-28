import React from "react";
import {
  DashboardData, monthLabel, prevYearMonthLabel, nextMonthLabel,
  fmt, fmt1, fmtMoney, fmtM, fmtDelta, deltaPct, MONTHS, MONTHS_SHORT, MONTHS_GENITIVE, monthWorkdays, sum,
} from "./data";
import { Analysis } from "./analytics";
import { DeltaPill, LineChart, Ring, SegmentBars, WeekBars } from "./charts";

function PSlide({ num, title, d, page, children }: {
  num: string; title: string; d: DashboardData; page: number; children: React.ReactNode;
}) {
  return (
    <div className="print-slide" style={{ padding: "11mm 13mm 9mm" }}>
      <div className="flex items-start justify-between mb-4" style={{ marginBottom: "6mm" }}>
        <div>
          <div className="font-mono" style={{ fontSize: "9.5px", letterSpacing: "0.25em", color: "var(--amber)", fontWeight: 600 }}>
            {num} / · ИТОГИ РАБОТЫ ОТДЕЛА МАРКЕТИНГА · {monthLabel(d).toUpperCase()}
          </div>
          <h2 className="font-display" style={{ fontSize: "23px", fontWeight: 700, marginTop: "2.5mm", color: "var(--ink)" }}>{title}</h2>
        </div>
        <div className="font-mono" style={{ fontSize: "10px", color: "var(--dim)", textAlign: "right" }}>
          маркетинг · месяц/год<br />стр. {page} / 9
        </div>
      </div>
      <div style={{ height: "calc(100% - 28mm)" }}>{children}</div>
    </div>
  );
}

function Stat({ label, value, sub, color }: { label: string; value: string; sub?: React.ReactNode; color?: string }) {
  return (
    <div className="panel" style={{ padding: "4mm 5mm" }}>
      <div className="font-mono" style={{ fontSize: "9.5px", letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--dim)" }}>{label}</div>
      <div className="font-display" style={{ fontSize: "22px", fontWeight: 700, marginTop: "1.5mm", color: color ?? "var(--ink)" }}>{value}</div>
      {sub && <div style={{ marginTop: "1.5mm" }}>{sub}</div>}
    </div>
  );
}

const TRACK = "rgba(12,34,38,0.10)";
const G_FACT = "linear-gradient(90deg,#e08e12,#ffb640)";
const G_PREV = "linear-gradient(90deg,#43637a,#7ba2b4)";
const G_PLAN = "linear-gradient(90deg,#0a6b5a,#14b396)";

export function PrintSheet({ d, a }: { d: DashboardData; a: Analysis }) {
  const upto = d.period.monthIndex + 1;
  const avgReq = a.reqYTD / upto;
  const yearForecast = Math.round(a.reqYTD + avgReq * (12 - upto));
  const prevFull = sum(d.requestsYear.prev);
  const fcDelta = ((yearForecast - prevFull) / prevFull) * 100;
  const nmLabel = nextMonthLabel(d);
  const prevNmLabel = `${nmLabel.split(" ")[0]} ${d.period.year - 1}`;

  // дневной ряд по всем рабочим дням месяца
  const days = monthWorkdays(d);
  const planTotal = sum(days.map((x) => x.plan));
  const factTotal = sum(days.map((x) => x.fact));

  return (
    <div className="print-sheet">
      {/* 1 · титул */}
      <PSlide num="00" title="Итоги работы отдела маркетинга · месяц / год" d={d} page={1}>
        <div className="flex flex-col justify-between h-full">
          <div>
            <div className="font-display" style={{ fontSize: "52px", fontWeight: 800, lineHeight: 1.05, color: "var(--ink)" }}>
              {monthLabel(d)}
            </div>
            <p style={{ fontSize: "13.5px", color: "var(--muted)", maxWidth: "160mm", marginTop: "4mm", lineHeight: 1.6 }}>
              Запросы по сегментам оборудования (ВК, ВП, РД, ПОТОК, Терминалы, Датчики, Дозаторы, ВА), ритм рабочих дней недели,
              цена лида, расходы Яндекс.Директ и планы на следующий месяц — в сравнении с аналогичными периодами прошлого года.
            </p>
          </div>
          <div className="flex items-stretch" style={{ borderTop: "1px solid var(--line)", paddingTop: "5mm", gap: "10mm" }}>
            <div>
              <div className="font-mono" style={{ fontSize: "10px", letterSpacing: "0.2em", color: "var(--dim)", textTransform: "uppercase" }}>запросов за месяц</div>
              <div className="font-display" style={{ fontSize: "36px", fontWeight: 700, color: "var(--amber)" }}>{fmt(d.month.fact)}</div>
            </div>
            <div>
              <div className="font-mono" style={{ fontSize: "10px", letterSpacing: "0.2em", color: "var(--dim)", textTransform: "uppercase" }}>выполнение плана</div>
              <div className="font-display" style={{ fontSize: "36px", fontWeight: 700 }}>{a.fulfillment.toFixed(1).replace(".", ",")}%</div>
            </div>
            <div>
              <div className="font-mono" style={{ fontSize: "10px", letterSpacing: "0.2em", color: "var(--dim)", textTransform: "uppercase" }}>директ за {MONTHS[d.period.monthIndex].toLowerCase()}</div>
              <div className="font-display" style={{ fontSize: "36px", fontWeight: 700, color: "var(--teal)" }}>{fmtM(d.spend.cur[d.period.monthIndex])}</div>
            </div>
            <div>
              <div className="font-mono" style={{ fontSize: "10px", letterSpacing: "0.2em", color: "var(--dim)", textTransform: "uppercase" }}>запросы г/г</div>
              <div className="font-display" style={{ fontSize: "36px", fontWeight: 700, color: a.monthYoY >= 0 ? "var(--teal)" : "var(--coral)" }}>{fmtDelta(a.monthYoY)}</div>
            </div>
          </div>
        </div>
      </PSlide>

      {/* 2 · план/факт */}
      <PSlide num="01" title={`Количество запросов за месяц: план / факт`} d={d} page={2}>
        <div className="flex gap-5 h-full items-center">
          <div className="flex flex-col items-center" style={{ width: "56mm" }}>
            <Ring pct={a.fulfillment} size={160} />
            <div className="font-mono" style={{ fontSize: "10.5px", color: "var(--dim)", marginTop: "3mm" }}>план {fmt(d.month.plan)} · факт {fmt(d.month.fact)}</div>
          </div>
          <div className="flex-1 flex flex-col gap-4">
            {[
              { l: `Факт · ${monthLabel(d)}`, v: d.month.fact, c: "var(--amber)", g: G_FACT },
              { l: `Факт · ${prevYearMonthLabel(d)}`, v: d.month.prevYearFact, c: "var(--steel)", g: G_PREV },
              { l: `План · ${monthLabel(d)}`, v: d.month.plan, c: "var(--teal)", g: G_PLAN },
            ].map((r) => {
              const base = Math.max(d.month.plan, d.month.fact, d.month.prevYearFact);
              return (
                <div key={r.l}>
                  <div className="flex justify-between" style={{ fontSize: "12.5px", marginBottom: "1.4mm" }}>
                    <span className="font-mono" style={{ color: "var(--muted)" }}>{r.l}</span>
                    <span className="font-display" style={{ fontWeight: 700, fontSize: "17px", color: r.c }}>{fmt(r.v)}</span>
                  </div>
                  <div style={{ height: "3.6mm", borderRadius: 4, background: TRACK, overflow: "hidden" }}>
                    <div style={{ width: `${(r.v / base) * 100}%`, height: "100%", background: r.g }} />
                  </div>
                </div>
              );
            })}
            <div className="panel" style={{ padding: "3.5mm 5mm", display: "flex", alignItems: "center", gap: "4mm" }}>
              <span className="font-display" style={{ fontWeight: 700, fontSize: "20px", color: a.totalDelta >= 0 ? "var(--teal)" : "var(--coral)" }}>
                {a.totalDelta >= 0 ? "+" : "−"}{fmt(Math.abs(a.totalDelta))} шт
              </span>
              <span style={{ fontSize: "12px", color: "var(--muted)" }}>к результату {MONTHS_GENITIVE[d.period.monthIndex]} {d.period.year - 1} ({fmtDelta(a.monthYoY)} г/г)</span>
            </div>
          </div>
        </div>
      </PSlide>

      {/* 3 · сегменты */}
      <PSlide num="02" title="Запросы по сегментам оборудования · г/г" d={d} page={3}>
        <div className="flex items-center gap-4" style={{ marginBottom: "3mm" }}>
          <span className="font-mono" style={{ fontSize: "10.5px", color: "var(--muted)" }}>■ факт {MONTHS_SHORT[d.period.monthIndex]} {d.period.year}</span>
          <span className="font-mono" style={{ fontSize: "10.5px", color: "var(--dim)" }}>■ тот же месяц {d.period.year - 1}</span>
          <span className="font-mono" style={{ fontSize: "10.5px", color: "var(--dim)", marginLeft: "auto" }}>
            Σ = {fmt(sum(d.month.segments.map((s) => s.fact)))} шт · растут {d.month.segments.filter((s) => s.fact >= s.prevYear).length} из {d.month.segments.length} · лидер «{a.topSegment.code}» {fmtDelta(a.topSegment.delta)}
          </span>
        </div>
        <SegmentBars segments={d.month.segments} />
      </PSlide>

      {/* 4 · рабочие дни месяца */}
      <PSlide num="03" title="Распределение запросов по рабочим дням месяца · план / факт" d={d} page={4}>
        <div className="flex items-center gap-4" style={{ marginBottom: "2mm" }}>
          <span className="font-mono" style={{ fontSize: "10.5px", color: "var(--muted)" }}>■ план / день</span>
          <span className="font-mono" style={{ fontSize: "10.5px", color: "var(--amber)" }}>■ факт / день</span>
          <span className="font-mono" style={{ fontSize: "10.5px", color: "var(--dim)", marginLeft: "auto" }}>
            все {days.length} рабочих дней · {monthLabel(d).toLowerCase()} · факт {fmt(factTotal)} / план {fmt(planTotal)}
          </span>
        </div>
        <WeekBars
          labels={days.map((x) => x.label)}
          subLabels={days.map((x) => x.sub)}
          fullLabels={days.map((x) => x.full)}
          plan={days.map((x) => x.plan)}
          fact={days.map((x) => x.fact)}
          height={330}
        />
      </PSlide>

      {/* 5 · цена лида */}
      <PSlide num="04" title="Средняя цена лида · в сравнении с прошлым годом" d={d} page={5}>
        <div className="flex gap-6 items-center h-full">
          <div className="flex-1 flex flex-col gap-7">
            {[
              { l: monthLabel(d), v: d.month.leadPrice, c: "var(--amber)", g: G_FACT },
              { l: prevYearMonthLabel(d), v: d.month.leadPricePrevYear, c: "var(--steel)", g: G_PREV },
            ].map((r) => {
              const maxP = Math.max(d.month.leadPrice, d.month.leadPricePrevYear) * 1.05;
              return (
                <div key={r.l}>
                  <div className="flex justify-between items-baseline" style={{ marginBottom: "1.8mm" }}>
                    <span className="font-mono" style={{ fontSize: "10.5px", color: "var(--muted)", letterSpacing: "0.15em", textTransform: "uppercase" }}>{r.l}</span>
                    <span className="font-display" style={{ fontWeight: 700, fontSize: "26px", color: r.c }}>{fmtMoney(r.v)}</span>
                  </div>
                  <div style={{ height: "4mm", borderRadius: 4, background: TRACK, overflow: "hidden" }}>
                    <div style={{ width: `${(r.v / maxP) * 100}%`, height: "100%", background: r.g }} />
                  </div>
                </div>
              );
            })}
            <div className="flex items-center gap-3">
              <DeltaPill value={a.leadDelta} goodWhenDown />
              <span style={{ fontSize: "12px", color: "var(--muted)" }}>
                {a.leadDelta <= 0 ? "стоимость обращения снижается при том же качестве трафика" : "стоимость обращения растёт — требуется оптимизация кампаний"}
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-3" style={{ width: "86mm" }}>
            <Stat
              label="Динамика г/г"
              value={fmtDelta(a.leadDelta)}
              sub={<span className="font-mono" style={{ fontSize: "10px", color: "var(--dim)" }}>{fmtMoney(d.month.leadPricePrevYear)} → {fmtMoney(d.month.leadPrice)}</span>}
              color={a.leadDelta <= 0 ? "var(--teal)" : "var(--coral)"}
            />
            <Stat
              label="Изменение за лид"
              value={`${d.month.leadPrice <= d.month.leadPricePrevYear ? "−" : "+"}${fmtMoney(Math.abs(d.month.leadPrice - d.month.leadPricePrevYear))}`}
              sub={<span className="font-mono" style={{ fontSize: "10px", color: "var(--dim)" }}>к цене лида {d.period.year - 1} года</span>}
            />
          </div>
        </div>
      </PSlide>

      {/* 6 · Директ */}
      <PSlide num="05" title={`Расходы Яндекс.Директ за год, млн ₽ · ${d.period.year} / ${d.period.year - 1}`} d={d} page={6}>
        <div className="flex gap-5 items-center h-full">
          <div style={{ width: "183mm" }}>
            <LineChart
              labels={MONTHS_SHORT} a={d.spend.cur} b={d.spend.prev} splitIndex={d.period.monthIndex}
              aLabel={`${d.period.year}`} bLabel={`${d.period.year - 1}`}
              fmtVal={(v) => `${fmt1(v)} млн ₽`} fmtTick={(v) => v >= 10 ? v.toFixed(0) : v.toFixed(1).replace(".", ",")}
              fmtPoint={(v) => fmt1(v)}
              showValues
            />
          </div>
          <div className="flex flex-col gap-2.5 flex-1">
            <Stat label={`Итого ${upto} мес ${d.period.year}`} value={fmtM(a.spendYTD)} sub={<DeltaPill value={a.spendDelta} goodWhenDown />} color="var(--amber)" />
            <Stat label={`За тот же период ${d.period.year - 1}`} value={fmtM(a.spendYTDPrev)} color="var(--steel)" />
            <Stat label={`Средний бюджет / мес · ${d.period.year}`} value={fmtM(a.avgMonthlySpend)} sub={`пик ${d.period.year - 1}: ${a.bestSpendMonth.name.toLowerCase()} · ${fmt1(a.bestSpendMonth.value)} млн`} />
          </div>
        </div>
      </PSlide>

      {/* 7 · год */}
      <PSlide num="06" title={`Количество запросов за год, шт · ${d.period.year} / ${d.period.year - 1}`} d={d} page={7}>
        <div className="flex gap-5 items-center h-full">
          <div style={{ width: "183mm" }}>
            <LineChart
              labels={MONTHS_SHORT} a={d.requestsYear.cur} b={d.requestsYear.prev} splitIndex={d.period.monthIndex}
              aColor="var(--teal)" aLabel={`${d.period.year}`} bLabel={`${d.period.year - 1}`}
              fmtVal={(v) => `${fmt(v)} шт`} fmtTick={(v) => v >= 1000 ? `${(v / 1000).toFixed(1).replace(".", ",")}к` : String(Math.round(v))}
              fmtPoint={(v) => v >= 1000 ? `${fmt1(v / 1000)}к` : String(Math.round(v))}
              showValues
            />
          </div>
          <div className="flex flex-col gap-2.5 flex-1">
            <Stat label={`Накоплено за ${upto} мес`} value={`${fmt(a.reqYTD)} шт`} sub={<DeltaPill value={a.reqDelta} />} color="var(--teal)" />
            <Stat label={`Итог ${d.period.year - 1}`} value={`${fmt(prevFull)} шт`} color="var(--steel)" />
            <Stat label="Прогноз полного года" value={`${fmt(yearForecast)} шт`} sub={<DeltaPill value={fcDelta} />} />
          </div>
        </div>
      </PSlide>

      {/* 8 · план следующего месяца */}
      <PSlide num="07" title={`Планы по запросам на ${nmLabel} · к ${prevNmLabel}`} d={d} page={8}>
        <div className="flex gap-6 items-center h-full">
          <div className="flex-1 flex flex-col gap-5">
            {[
              { l: `Факт · ${prevNmLabel}`, v: d.nextMonth.prevYearFact, c: "var(--steel)", g: G_PREV },
              { l: `План · ${nmLabel}`, v: d.nextMonth.plan, c: "var(--amber)", g: G_FACT },
              { l: "Прогноз факта", v: a.nextForecast, c: "var(--teal)", g: G_PLAN },
            ].map((r) => {
              const base = Math.max(d.nextMonth.plan, d.nextMonth.prevYearFact, a.nextForecast);
              return (
                <div key={r.l}>
                  <div className="flex justify-between items-baseline" style={{ marginBottom: "1.8mm" }}>
                    <span className="font-mono" style={{ fontSize: "10.5px", color: "var(--muted)", letterSpacing: "0.15em", textTransform: "uppercase" }}>{r.l}</span>
                    <span className="font-display" style={{ fontWeight: 700, fontSize: "20px", color: r.c }}>{fmt(r.v)} шт</span>
                  </div>
                  <div style={{ height: "4mm", borderRadius: 4, background: TRACK, overflow: "hidden" }}>
                    <div style={{ width: `${(r.v / base) * 100}%`, height: "100%", background: r.g }} />
                  </div>
                </div>
              );
            })}
            <div className="font-mono" style={{ fontSize: "10px", color: "var(--dim)" }}>
              * прогноз — план × коэффициент выполнения плана отчётного месяца ({a.fulfillment.toFixed(0)}%)
            </div>
          </div>
          <div className="flex flex-col gap-3" style={{ width: "86mm" }}>
            <Stat label="Амбиция плана г/г" value={fmtDelta(a.nextDelta)} sub={<span className="font-mono" style={{ fontSize: "10px", color: "var(--dim)" }}>{fmt(d.nextMonth.prevYearFact)} → {fmt(d.nextMonth.plan)} шт</span>} color={a.nextDelta >= 0 ? "var(--teal)" : "var(--coral)"} />
            <Stat label="Прогноз факта" value={`${fmt(a.nextForecast)} шт`} color="var(--teal)" />
          </div>
        </div>
      </PSlide>

      {/* 9 · выводы */}
      <PSlide num="08" title="Аналитика: автоматические выводы" d={d} page={9}>
        <div className="grid grid-cols-2 gap-3 content-start" style={{ fontSize: "13px" }}>
          {a.insights.map((ins, i) => (
            <div key={i} className="panel" style={{ padding: "3.5mm 4.5mm", borderColor: ins.tone === "good" ? "rgba(8,122,102,0.45)" : ins.tone === "bad" ? "rgba(207,58,37,0.45)" : "rgba(194,106,0,0.4)" }}>
              <div className="font-mono" style={{ fontSize: "9.5px", letterSpacing: "0.2em", textTransform: "uppercase", color: ins.tone === "good" ? "var(--teal)" : ins.tone === "bad" ? "var(--coral)" : "var(--amber)", marginBottom: "1.5mm" }}>
                {ins.tone === "good" ? "позитив" : ins.tone === "bad" ? "риск" : "наблюдение"} · {String(i + 1).padStart(2, "0")}
              </div>
              <span style={{ color: "var(--ink)", lineHeight: 1.55 }}>{ins.text}</span>
            </div>
          ))}
        </div>
      </PSlide>
    </div>
  );
}
