import React from "react";
import {
  DashboardData, monthLabel, prevYearMonthLabel, nextMonthLabel,
  fmt, fmt1, fmtMoney, fmtM, fmtDelta, MONTHS_SHORT, WEEKDAYS, sum,
} from "./data";
import { Analysis } from "./analytics";
import { useMounted } from "./hooks";
import { DeltaPill, Legend, LineChart, Ring, SegmentBars, Ticker, WeekBars } from "./charts";

/* ---------- каркас слайда ---------- */
export function SlideShell({ num, kicker, title, chip, children }: {
  num: string; kicker: string; title: React.ReactNode;
  chip?: React.ReactNode; children: React.ReactNode;
}) {
  return (
    <section className="h-full flex flex-col min-h-0">
      <header className="flex items-start justify-between gap-6 mb-5 shrink-0">
        <div className="stagger">
          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] tracking-[0.25em] text-[var(--amber)]">{num} /</span>
            <span className="kicker">{kicker}</span>
          </div>
          <h2 className="font-display font-bold text-[26px] xl:text-[31px] leading-tight mt-2 text-[var(--ink)]">{title}</h2>
        </div>
        {chip && (
          <div className="hidden md:flex items-center gap-2.5 panel-inset px-4 py-2.5 max-w-[430px] shrink-0">
            <span className="w-2 h-2 rounded-full bg-[var(--teal)] pulse-dot shrink-0" />
            <span className="font-mono text-[11.5px] leading-snug text-[var(--muted)]">{chip}</span>
          </div>
        )}
      </header>
      <div className="flex-1 min-h-0">{children}</div>
    </section>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

/* ---------- 00 · титул ---------- */
export function SlideCover({ d, a }: { d: DashboardData; a: Analysis }) {
  const mi = d.period.monthIndex;
  const yy = String(d.period.year).slice(2);
  return (
    <section className="h-full flex flex-col justify-between relative overflow-hidden">
      <div className="absolute right-0 top-1/2 -translate-y-1/2 select-none pointer-events-none hidden lg:block" aria-hidden>
        <div className="font-mono font-semibold text-[168px] xl:text-[210px] leading-none text-transparent" style={{ WebkitTextStroke: "1.5px rgba(100,136,154,0.28)" }}>
          {String(mi + 1).padStart(2, "0")}
        </div>
        <div className="font-mono text-[11px] tracking-[0.6em] text-[var(--dim)] text-right mt-2">ОТЧЁТНЫЙ МЕСЯЦ · {d.period.year}</div>
      </div>

      <div className="stagger max-w-[860px]">
        <div className="flex items-center gap-3 mb-6">
          <span className="h-[2px] w-10 bg-[var(--amber)]" />
          <span className="kicker">Отдел маркетинга · интерактивная презентация</span>
        </div>
        <h1 className="font-display font-extrabold leading-[0.95] text-[52px] xl:text-[76px]">
          {MONTHS_SHORT[mi].toUpperCase()}
          <span className="outline-word"> ’{yy}</span>
          <br />
          <span className="text-[30px] xl:text-[42px] font-bold text-[var(--muted)]">итоги работы · месяц / год</span>
        </h1>
        <p className="mt-6 max-w-[560px] text-[15px] leading-relaxed text-[var(--muted)]">
          Запросы по сегментам оборудования, динамика к прошлому году, цена лида,
          расходы Яндекс.Директ и планы — на одной сцене. Данные редактируются,
          выводы пересчитываются автоматически.
        </p>
      </div>

      <div className="stagger flex items-stretch gap-0 border-t border-[var(--line)] pt-6 pb-2 max-w-[900px]">
        <div className="pr-10">
          <div className="kicker mb-2.5">запросов за месяц</div>
          <Ticker value={d.month.fact} className="font-display font-bold text-[44px] xl:text-[52px] leading-none text-[var(--amber2)]" />
        </div>
        <div className="w-px bg-[var(--line2)] mx-2" />
        <div className="px-10">
          <div className="kicker mb-2.5">план выполнен</div>
          <Ticker value={a.fulfillment} format={(v) => `${v.toFixed(1).replace(".", ",")}%`} className="font-display font-bold text-[32px] leading-none" />
          <div className="mt-2"><DeltaPill value={a.monthYoY} /></div>
        </div>
        <div className="w-px bg-[var(--line2)] mx-2 hidden sm:block" />
        <div className="pl-10 hidden sm:block">
          <div className="kicker mb-2.5">директ за {mi + 1} мес</div>
          <Ticker value={a.spendYTD} format={(v) => fmtM(v)} decimals={2} className="font-display font-bold text-[32px] leading-none text-[var(--teal)]" />
          <div className="mt-2"><DeltaPill value={a.spendDelta} goodWhenDown /></div>
        </div>
      </div>

      <div className="font-mono text-[11px] text-[var(--dim)] flex items-center gap-2 shrink-0">
        <span className="blink-soft text-[var(--amber)]">▸</span> листайте: <span className="kbd">→</span> <span className="kbd">Space</span> или клик по разделам слева
      </div>
    </section>
  );
}

/* ---------- 01 · план/факт ---------- */
export function SlidePlanFact({ d, a }: { d: DashboardData; a: Analysis }) {
  const m = d.month;
  const mounted = useMounted();
  const base = Math.max(m.plan, m.fact, m.prevYearFact);
  const bar = (v: number) => (mounted ? `${(v / base) * 100}%` : "0%");
  return (
    <SlideShell num="01" kicker="количество запросов" title={<>{monthLabel(d)}: план / факт</>}
      chip={<Chip>{a.insights[0].text}</Chip>}>
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-5 h-full min-h-0">
        <div className="panel panel-hover flex flex-col items-center justify-center gap-6 p-6">
          <Ring pct={a.fulfillment} />
          <div className="grid grid-cols-3 gap-4 w-full text-center">
            <div className="panel-inset py-3 px-2">
              <div className="font-mono text-[10px] text-[var(--dim)] uppercase tracking-wider">план</div>
              <div className="font-display font-semibold text-lg mt-1">{fmt(m.plan)}</div>
            </div>
            <div className="panel-inset py-3 px-2 border-[rgba(255,176,32,0.35)]">
              <div className="font-mono text-[10px] text-[var(--amber)] uppercase tracking-wider">факт</div>
              <div className="font-display font-semibold text-lg mt-1 text-[var(--amber2)]">{fmt(m.fact)}</div>
            </div>
            <div className="panel-inset py-3 px-2">
              <div className="font-mono text-[10px] text-[var(--dim)] uppercase tracking-wider">недобор</div>
              <div className={`font-display font-semibold text-lg mt-1 ${m.plan - m.fact > 0 ? "text-[var(--coral)]" : "text-[var(--teal)]"}`}>
                {m.plan - m.fact > 0 ? `−${fmt(m.plan - m.fact)}` : "0"}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-5 min-h-0">
          <div className="panel panel-hover p-6 flex-1">
            <div className="flex items-center justify-between mb-6">
              <span className="kicker">факт к прошлому году</span>
              <DeltaPill value={a.monthYoY} />
            </div>
            <div className="flex flex-col gap-5">
              {[
                { label: `Факт · ${monthLabel(d)}`, v: m.fact, color: "linear-gradient(90deg,#e08e12,var(--amber2))", text: "var(--amber2)" },
                { label: `Факт · ${prevYearMonthLabel(d)}`, v: m.prevYearFact, color: "linear-gradient(90deg,#4c6b7c,#7ba2b4)", text: "var(--steel)" },
                { label: `План · ${monthLabel(d)}`, v: m.plan, color: "linear-gradient(90deg,#2b4d49,#3ad6b6)", text: "var(--teal)" },
              ].map((r, i) => (
                <div key={r.label}>
                  <div className="flex items-baseline justify-between mb-1.5">
                    <span className="font-mono text-[11px] text-[var(--muted)] uppercase tracking-wider">{r.label}</span>
                    <span className="font-display font-semibold text-xl" style={{ color: r.text }}>{fmt(r.v)}</span>
                  </div>
                  <div className="h-[10px] rounded-[4px] bg-[rgba(30,58,64,0.5)] overflow-hidden">
                    <div className="h-full rounded-[4px]" style={{ width: bar(r.v), background: r.color, transition: `width 1.1s cubic-bezier(0.22,1,0.36,1) ${i * 140}ms` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="panel panel-hover p-5 flex items-center gap-5">
            <div className="font-display font-bold text-2xl shrink-0" style={{ color: a.totalDelta >= 0 ? "var(--teal)" : "var(--coral)" }}>
              {a.totalDelta >= 0 ? "+" : "−"}{fmt(Math.abs(a.totalDelta))}
            </div>
            <p className="text-[13.5px] leading-snug text-[var(--muted)]">
              запросов сверх результата {prevYearMonthLabel(d).toLowerCase()} — годовой прирост потока при том же составе каналов.
            </p>
          </div>
        </div>
      </div>
    </SlideShell>
  );
}

/* ---------- 02 · сегменты ---------- */
export function SlideSegments({ d, a }: { d: DashboardData; a: Analysis }) {
  return (
    <SlideShell num="02" kicker="структура спроса" title={<>Запросы по сегментам оборудования</>}
      chip={<Chip>{`Драйвер — «${a.topSegment.code}»: ${fmtDelta(a.topSegment.delta)} г/г`}</Chip>}>
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] gap-5 h-full min-h-0">
        <div className="panel p-5 flex flex-col min-h-0">
          <div className="flex items-center justify-between mb-3 shrink-0">
            <Legend items={[
              { color: "var(--amber)", label: `факт ${MONTHS_SHORT[d.period.monthIndex]} ${d.period.year}` },
              { color: "#5c7f92", label: `тот же месяц ${d.period.year - 1}` },
            ]} />
            <span className="font-mono text-[11px] text-[var(--dim)]">Σ = {fmt(sum(d.month.segments.map((s) => s.fact)))} шт</span>
          </div>
          <div className="flex-1 overflow-y-auto min-h-0 pr-1">
            <SegmentBars segments={d.month.segments} />
          </div>
        </div>
        <div className="flex flex-col gap-4 min-h-0">
          <div className="panel panel-hover p-5">
            <div className="kicker mb-3 text-[var(--teal)]">лучшая динамика</div>
            <div className="flex items-center justify-between">
              <span className="font-display font-bold text-3xl">{a.topSegment.code}</span>
              <DeltaPill value={a.topSegment.delta} />
            </div>
            <p className="text-[12.5px] text-[var(--muted)] mt-2 leading-snug">
              {fmt(a.topSegment.fact)} запросов — ставка на сегмент оправдана, масштабируем кампании.
            </p>
          </div>
          <div className="panel panel-hover p-5">
            <div className="kicker mb-3 text-[var(--coral)]">требует внимания</div>
            <div className="flex items-center justify-between">
              <span className="font-display font-bold text-3xl">{a.worstSegment.code}</span>
              <DeltaPill value={a.worstSegment.delta} />
            </div>
            <p className="text-[12.5px] text-[var(--muted)] mt-2 leading-snug">
              {fmt(a.worstSegment.fact)} запросов — проверить семантику, ставки и посадочные страницы.
            </p>
          </div>
          <div className="panel panel-hover p-5 flex-1">
            <div className="kicker mb-3">концентрация спроса</div>
            <TopShare d={d} />
          </div>
        </div>
      </div>
    </SlideShell>
  );
}

function TopShare({ d }: { d: DashboardData }) {
  const mounted = useMounted(200);
  const total = sum(d.month.segments.map((s) => s.fact)) || 1;
  const top3 = [...d.month.segments].sort((x, y) => y.fact - x.fact).slice(0, 3);
  const share = (sum(top3.map((s) => s.fact)) / total) * 100;
  return (
    <div className="flex flex-col gap-3">
      {top3.map((s, i) => (
        <div key={s.code}>
          <div className="flex justify-between font-mono text-[11.5px] mb-1">
            <span className="text-[var(--muted)]">{i + 1}. {s.code}</span>
            <span className="text-[var(--amber2)]">{((s.fact / total) * 100).toFixed(1).replace(".", ",")}%</span>
          </div>
          <div className="h-[6px] rounded-full bg-[rgba(30,58,64,0.5)] overflow-hidden">
            <div className="h-full rounded-full bg-[linear-gradient(90deg,var(--teal),#7ee8d2)]"
              style={{ width: mounted ? `${(s.fact / total) * 100}%` : "0%", transition: `width 1s ease ${i * 130}ms` }} />
          </div>
        </div>
      ))}
      <p className="text-[12px] text-[var(--dim)] mt-1 leading-snug">
        Топ-3 сегмента дают <span className="text-[var(--ink)] font-mono">{share.toFixed(0)}%</span> всех запросов месяца.
      </p>
    </div>
  );
}

/* ---------- 03 · дни недели ---------- */
export function SlideWeekdays({ d, a }: { d: DashboardData; a: Analysis }) {
  return (
    <SlideShell num="03" kicker="ритм недели" title={<>Распределение запросов по дням недели</>}
      chip={<Chip>{`Пик — ${a.bestDay.name.toLowerCase()}: ${a.bestDay.value} зап./день`}</Chip>}>
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] gap-5 h-full min-h-0">
        <div className="panel p-5 flex flex-col min-h-0">
          <div className="flex items-center justify-between mb-4 shrink-0">
            <Legend items={[
              { color: "#7ba2b4", label: "план / день" },
              { color: "var(--amber)", label: "факт / день" },
            ]} />
            <span className="font-mono text-[11px] text-[var(--dim)]">среднее за отчётный месяц</span>
          </div>
          <div className="flex-1 min-h-0">
            <WeekBars labels={WEEKDAYS} plan={d.month.weekPlan} fact={d.month.weekFact} height={250} />
          </div>
        </div>
        <div className="flex flex-col gap-4 min-h-0">
          <div className="panel panel-hover p-5">
            <div className="kicker mb-2">пиковый день</div>
            <div className="font-display font-bold text-2xl">{a.bestDay.name}</div>
            <div className="font-mono text-[13px] text-[var(--amber2)] mt-1">{a.bestDay.value} запросов / день</div>
          </div>
          <div className="panel panel-hover p-5">
            <div className="kicker mb-2">слабое место</div>
            <div className="font-display font-bold text-2xl">{a.weakWorkday.name}</div>
            <p className="text-[12.5px] text-[var(--muted)] mt-1.5 leading-snug">
              факт <span className="font-mono text-[var(--coral)]">{a.weakWorkday.value}</span> против плана{" "}
              <span className="font-mono">{a.weakWorkday.plan}</span> — усиливаем ретаргетинг середины недели.
            </p>
          </div>
          <div className="panel panel-hover p-5 flex-1">
            <div className="kicker mb-2">выходные</div>
            <div className="font-display font-bold text-2xl text-[var(--steel)]">
              {a.weekendShare.toFixed(1).replace(".", ",")}%
            </div>
            <p className="text-[12.5px] text-[var(--muted)] mt-1.5 leading-snug">
              доля запросов Сб–Вс: B2B-специфика — бюджеты выходного дня можно перераспределить на будни.
            </p>
          </div>
        </div>
      </div>
    </SlideShell>
  );
}

/* ---------- 04 · цена лида ---------- */
export function SlideLeadPrice({ d, a }: { d: DashboardData; a: Analysis }) {
  const m = d.month;
  const mounted = useMounted();
  const maxP = Math.max(m.leadPrice, m.leadPricePrevYear) * 1.05;
  const economy = (m.leadPricePrevYear - m.leadPrice) * m.fact;
  return (
    <SlideShell num="04" kicker="эффективность" title={<>Средняя цена лида · г/г</>}
      chip={<Chip>{a.leadDelta <= 0
        ? `Лид дешевле на ${Math.abs(a.leadDelta).toFixed(1)}% — экономия ${(a.leadEconomy / 1000).toFixed(0)} тыс. ₽ / 100 лидов`
        : `Лид дороже на ${a.leadDelta.toFixed(1)}% — нужен аудит ставок`}</Chip>}>
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-5 h-full min-h-0">
        <div className="panel p-6 flex flex-col justify-center gap-8">
          {[
            { label: `${monthLabel(d)}`, v: m.leadPrice, color: "linear-gradient(90deg,#e08e12,var(--amber2))", text: "var(--amber2)", big: true },
            { label: prevYearMonthLabel(d), v: m.leadPricePrevYear, color: "linear-gradient(90deg,#4c6b7c,#7ba2b4)", text: "var(--steel)", big: false },
          ].map((r, i) => (
            <div key={r.label}>
              <div className="flex items-end justify-between mb-2">
                <span className="kicker">{r.label}</span>
                <div className="flex items-center gap-3">
                  <Ticker value={r.v} format={fmtMoney}
                    className={`font-display font-bold leading-none ${r.big ? "text-[40px] xl:text-[48px]" : "text-[26px]"}`} />
                  {r.big && <DeltaPill value={a.leadDelta} goodWhenDown className="mb-1.5" />}
                </div>
              </div>
              <div className="h-[12px] rounded-[4px] bg-[rgba(30,58,64,0.5)] overflow-hidden">
                <div className="h-full rounded-[4px]" style={{
                  width: mounted ? `${(r.v / maxP) * 100}%` : "0%",
                  background: r.color,
                  transition: `width 1.15s cubic-bezier(0.22,1,0.36,1) ${i * 160}ms`,
                }} />
              </div>
            </div>
          ))}
          <p className="text-[12.5px] text-[var(--dim)] leading-snug">
            Цена лида — средневзвешенная по всем каналам привлечения (Директ, SEO, маркетплейсы, выставки).
          </p>
        </div>
        <div className="flex flex-col gap-4 min-h-0">
          <div className="panel panel-hover p-5 flex-1 flex flex-col justify-center">
            <div className="kicker mb-2">эффект при объёме месяца</div>
            <div className="font-display font-bold text-[30px] leading-none" style={{ color: economy >= 0 ? "var(--teal)" : "var(--coral)" }}>
              {economy >= 0 ? "−" : "+"}{fmt(Math.abs(economy))} ₽
            </div>
            <p className="text-[12.5px] text-[var(--muted)] mt-2.5 leading-snug">
              {economy >= 0
                ? `бюджетная экономия при ${fmt(m.fact)} лидах — высвобождено на масштабирование «${a.topSegment.code}».`
                : `перерасход при ${fmt(m.fact)} лидах — требуется оптимизация кампаний.`}
            </p>
          </div>
          <div className="panel panel-hover p-5 flex-1 flex flex-col justify-center">
            <div className="kicker mb-2">цена лида по Директу</div>
            <div className="font-display font-bold text-[30px] leading-none text-[var(--blue)]">{fmtMoney(a.effectiveCpl)}</div>
            <p className="text-[12.5px] text-[var(--muted)] mt-2.5 leading-snug">
              средний бюджет Директа за месяц, отнесённый на факт запросов отчётного месяца.
            </p>
          </div>
        </div>
      </div>
    </SlideShell>
  );
}

/* ---------- 05 · расходы Директ ---------- */
export function SlideSpend({ d, a }: { d: DashboardData; a: Analysis }) {
  const upto = d.period.monthIndex + 1;
  return (
    <SlideShell num="05" kicker="Яндекс.Директ" title={<>Рекламные расходы за год, млн ₽</>}
      chip={<Chip>{`Директ за ${upto} мес: ${a.spendYTD.toFixed(2).replace(".", ",")} млн ₽ (${fmtDelta(a.spendDelta)} г/г)`}</Chip>}>
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] gap-5 h-full min-h-0">
        <div className="panel p-5 flex flex-col min-h-0">
          <div className="flex items-center justify-between mb-2 shrink-0">
            <Legend items={[
              { color: "var(--amber)", label: `${d.period.year} (факт + прогноз)` },
              { color: "#7ba2b4", label: `${d.period.year - 1} · факт`, dashed: true },
              { color: "var(--amber)", label: "прогноз темпа", dashed: true },
            ]} />
          </div>
          <div className="flex-1 min-h-0 flex items-center">
            <div className="w-full">
              <LineChart
                labels={MONTHS_SHORT} a={d.spend.cur} b={d.spend.prev} splitIndex={d.period.monthIndex}
                aLabel={`${d.period.year}`} bLabel={`${d.period.year - 1}`}
                fmtVal={(v) => `${fmt1(v)} млн ₽`} fmtTick={(v) => v >= 10 ? v.toFixed(0) : v.toFixed(1).replace(".", ",")}
              />
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-4 min-h-0">
          <div className="panel panel-hover p-5">
            <div className="kicker mb-2">итого за {upto} мес · {d.period.year}</div>
            <div className="flex items-center gap-3">
              <Ticker value={a.spendYTD} format={(v) => fmtM(v)} decimals={2} className="font-display font-bold text-[28px] leading-none text-[var(--amber2)]" />
              <DeltaPill value={a.spendDelta} goodWhenDown />
            </div>
            <div className="font-mono text-[11.5px] text-[var(--dim)] mt-2">за тот же период {d.period.year - 1}: {fmtM(a.spendYTDPrev)}</div>
          </div>
          <div className="panel panel-hover p-5">
            <div className="kicker mb-2">средний бюджет / мес</div>
            <div className="font-display font-bold text-[28px] leading-none">{fmtM(a.avgMonthlySpend)}</div>
            <div className="font-mono text-[11.5px] text-[var(--dim)] mt-2">пик прошлого года: {a.bestSpendMonth.name.toLowerCase()} · {fmt1(a.bestSpendMonth.value)} млн</div>
          </div>
          <div className="panel panel-hover p-5 flex-1">
            <div className="kicker mb-2">стоимость запроса</div>
            <p className="text-[13px] text-[var(--muted)] leading-relaxed">
              Расходы снижаются, а поток запросов растёт на <span className="font-mono text-[var(--teal)]">{fmtDelta(a.reqDelta)}</span> —
              эффективность закупки трафика улучшается второй квартал подряд.
            </p>
          </div>
        </div>
      </div>
    </SlideShell>
  );
}

/* ---------- 06 · запросы за год ---------- */
export function SlideYearRequests({ d, a }: { d: DashboardData; a: Analysis }) {
  const upto = d.period.monthIndex + 1;
  const avg = a.reqYTD / upto;
  const yearForecast = Math.round(a.reqYTD + avg * (12 - upto));
  const prevFull = sum(d.requestsYear.prev);
  const fcDelta = ((yearForecast - prevFull) / prevFull) * 100;
  return (
    <SlideShell num="06" kicker="годовая динамика" title={<>Запросы за год, шт · г/г</>}
      chip={<Chip>{`Прогноз года: ${fmt(yearForecast)} шт (${fmtDelta(fcDelta)} к итогу ${d.period.year - 1})`}</Chip>}>
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] gap-5 h-full min-h-0">
        <div className="panel p-5 flex flex-col min-h-0">
          <div className="flex items-center justify-between mb-2 shrink-0">
            <Legend items={[
              { color: "var(--teal)", label: `${d.period.year} (факт + прогноз)` },
              { color: "#7ba2b4", label: `${d.period.year - 1} · факт`, dashed: true },
            ]} />
          </div>
          <div className="flex-1 min-h-0 flex items-center">
            <div className="w-full">
              <LineChart
                labels={MONTHS_SHORT} a={d.requestsYear.cur} b={d.requestsYear.prev} splitIndex={d.period.monthIndex}
                aColor="var(--teal)" aLabel={`${d.period.year}`} bLabel={`${d.period.year - 1}`}
                fmtVal={(v) => `${fmt(v)} шт`} fmtTick={(v) => v >= 1000 ? `${(v / 1000).toFixed(1).replace(".", ",")}к` : String(Math.round(v))}
              />
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-4 min-h-0">
          <div className="panel panel-hover p-5">
            <div className="kicker mb-2">накоплено за {upto} мес</div>
            <div className="flex items-center gap-3">
              <Ticker value={a.reqYTD} className="font-display font-bold text-[28px] leading-none text-[var(--teal)]" />
              <DeltaPill value={a.reqDelta} />
            </div>
            <div className="font-mono text-[11.5px] text-[var(--dim)] mt-2">{d.period.year - 1}: {fmt(a.reqYTDPrev)} шт за тот же период</div>
          </div>
          <div className="panel panel-hover p-5">
            <div className="kicker mb-2">прогноз полного года</div>
            <div className="flex items-center gap-3">
              <span className="font-display font-bold text-[28px] leading-none">{fmt(yearForecast)}</span>
              <DeltaPill value={fcDelta} />
            </div>
            <div className="font-mono text-[11.5px] text-[var(--dim)] mt-2">итог {d.period.year - 1}: {fmt(prevFull)} шт</div>
          </div>
          <div className="panel panel-hover p-5 flex-1">
            <div className="kicker mb-2">средний темп</div>
            <p className="text-[13px] text-[var(--muted)] leading-relaxed">
              <span className="font-mono text-[var(--ink)]">{fmt(Math.round(avg))}</span> запросов/мес — при сохранении темпа год
              закроется на <span className="font-mono text-[var(--teal)]">{fmtDelta(fcDelta)}</span> к прошлому.
            </p>
          </div>
        </div>
      </div>
    </SlideShell>
  );
}

/* ---------- 07 · план следующего месяца ---------- */
export function SlideNextMonth({ d, a }: { d: DashboardData; a: Analysis }) {
  const mounted = useMounted();
  const nm = d.nextMonth;
  const nmLabel = nextMonthLabel(d);
  const prevLabel = `${nmLabel.split(" ")[0]} ${d.period.year - 1}`;
  const base = Math.max(nm.plan, nm.prevYearFact, a.nextForecast);
  const rows = [
    { label: `Факт · ${prevLabel}`, v: nm.prevYearFact, color: "linear-gradient(90deg,#4c6b7c,#7ba2b4)", text: "var(--steel)" },
    { label: `План · ${nmLabel}`, v: nm.plan, color: "linear-gradient(90deg,#e08e12,var(--amber2))", text: "var(--amber2)" },
    { label: "Прогноз факта*", v: a.nextForecast, color: "linear-gradient(90deg,#2b4d49,var(--teal))", text: "var(--teal)" },
  ];
  return (
    <SlideShell num="07" kicker="взгляд вперёд" title={<>Планы по запросам · {nmLabel}</>}
      chip={<Chip>{`План ${fmt(nm.plan)} шт — это ${fmtDelta(a.nextDelta)} к факту ${prevLabel.toLowerCase()}`}</Chip>}>
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-5 h-full min-h-0">
        <div className="panel p-6 flex flex-col justify-center gap-7">
          {rows.map((r, i) => (
            <div key={r.label}>
              <div className="flex items-baseline justify-between mb-2">
                <span className="kicker">{r.label}</span>
                <span className="font-display font-bold text-[26px] leading-none" style={{ color: r.text }}>{fmt(r.v)}</span>
              </div>
              <div className="h-[12px] rounded-[4px] bg-[rgba(30,58,64,0.5)] overflow-hidden">
                <div className="h-full rounded-[4px]" style={{
                  width: mounted ? `${(r.v / base) * 100}%` : "0%",
                  background: r.color,
                  transition: `width 1.15s cubic-bezier(0.22,1,0.36,1) ${i * 150}ms`,
                }} />
              </div>
            </div>
          ))}
          <p className="text-[12px] text-[var(--dim)] leading-snug">
            * прогноз факта — план, умноженный на коэффициент выполнения плана отчётного месяца ({a.fulfillment.toFixed(0)}%).
          </p>
        </div>
        <div className="flex flex-col gap-4 min-h-0">
          <div className="panel panel-hover p-5">
            <div className="kicker mb-2">амбиция плана</div>
            <div className="flex items-center gap-3">
              <span className="font-display font-bold text-[30px] leading-none">{fmtDelta(a.nextDelta)}</span>
              <DeltaPill value={a.nextDelta} />
            </div>
            <p className="text-[12.5px] text-[var(--muted)] mt-2.5 leading-snug">
              к факту {prevLabel.toLowerCase()} — рост обеспечивается запуском кампаний по «{a.topSegment.code}» и «{a.worstSegment.code}».
            </p>
          </div>
          <div className="panel panel-hover p-5 flex-1 flex flex-col justify-center">
            <div className="kicker mb-3">контрольные точки месяца</div>
            <ul className="flex flex-col gap-2.5">
              {[
                "Неделя 1: сплит-тест креативов по сегментам ТОП-3",
                "Неделя 2: перераспределение бюджета с выходных на Пн–Чт",
                `Неделя 3: промежуточный срез — цель ${fmt(Math.round(a.nextForecast * 0.7))} запросов`,
                `Неделя 4: фиксация факта, цель — не ниже ${fmt(a.nextForecast)} шт`,
              ].map((t, i) => (
                <li key={i} className="flex items-start gap-2.5 text-[12.5px] text-[var(--muted)] leading-snug">
                  <span className="mt-[5px] w-[7px] h-[7px] rounded-full bg-[var(--amber)] shrink-0" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </SlideShell>
  );
}

/* ---------- 08 · выводы ---------- */
export function SlideInsights({ d, a }: { d: DashboardData; a: Analysis }) {
  const tones = {
    good: { dot: "var(--teal)", border: "border-[rgba(58,214,182,0.3)]" },
    bad: { dot: "var(--coral)", border: "border-[rgba(255,109,85,0.3)]" },
    neutral: { dot: "var(--amber)", border: "border-[rgba(255,176,32,0.28)]" },
  } as const;
  return (
    <SlideShell num="08" kicker="аналитика" title={<>Автоматические выводы по отчёту</>}
      chip={<Chip>Пересчитываются при каждом изменении данных (клавиша E)</Chip>}>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 h-full min-h-0 content-start stagger overflow-y-auto pr-1">
        {a.insights.map((ins, i) => (
          <article key={i} className={`panel panel-hover p-5 border ${tones[ins.tone].border}`}>
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ background: tones[ins.tone].dot, boxShadow: `0 0 10px ${tones[ins.tone].dot}` }} />
              <span className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-[var(--dim)]">
                {ins.tone === "good" ? "позитив" : ins.tone === "bad" ? "риск" : "наблюдение"} · {String(i + 1).padStart(2, "0")}
              </span>
            </div>
            <p className="text-[13.5px] leading-relaxed text-[var(--ink)]/90">{ins.text}</p>
          </article>
        ))}
      </div>
      <div className="hairline-x mt-4 shrink-0" />
      <div className="flex items-center justify-between mt-3 shrink-0">
        <span className="font-mono text-[11px] text-[var(--dim)]">
          Сформировано автоматически · {monthLabel(d).toLowerCase()} · данных точек: {8 + 14 + 24 + 4}
        </span>
        <span className="font-mono text-[11px] text-[var(--muted)]">Экспорт в PDF — кнопка в шапке или <span className="kbd">Ctrl+P</span></span>
      </div>
    </SlideShell>
  );
}

/* ---------- реестр слайдов ---------- */
export const SLIDES_META = [
  { short: "Титул", nav: "Титульный лист" },
  { short: "План/факт", nav: "Запросы: план / факт" },
  { short: "Сегменты", nav: "Сегменты оборудования" },
  { short: "Дни недели", nav: "Дни недели: план / факт" },
  { short: "Цена лида", nav: "Средняя цена лида" },
  { short: "Директ", nav: "Расходы Яндекс.Директ" },
  { short: "Год", nav: "Запросы за год" },
  { short: "След. месяц", nav: "Планы на следующий месяц" },
  { short: "Выводы", nav: "Аналитика и выводы" },
];
