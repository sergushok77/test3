import React from "react";
import {
  DashboardData, monthLabel, prevYearMonthLabel, nextMonthLabel,
  fmt, fmt1, fmtMoney, fmtM, fmtDelta, deltaPct, MONTHS, MONTHS_SHORT, MONTHS_GENITIVE,
  WEEKDAYS, WEEKDAYS_FULL, monthWorkdays, sum,
} from "./data";
import { Analysis } from "./analytics";
import { useMounted } from "./hooks";
import { DeltaPill, Legend, LineChart, Ring, SegmentBars, Ticker, WeekBars } from "./charts";
import { IconEdit } from "./icons";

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
            <span className="font-mono text-[12.5px] font-semibold tracking-[0.25em] text-[var(--amber)]">{num} /</span>
            <span className="kicker">{kicker}</span>
          </div>
          <h2 className="font-display font-bold text-[28px] xl:text-[38px] leading-tight mt-2 text-[var(--ink)]">{title}</h2>
        </div>
        {chip && (
          <div className="hidden md:flex items-center gap-2.5 panel-inset px-4 py-3 max-w-[470px] shrink-0">
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--teal)] pulse-dot shrink-0" />
            <span className="font-mono text-[13px] leading-snug text-[var(--muted)]">{chip}</span>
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
        <div className="font-mono font-semibold text-[176px] xl:text-[220px] leading-none text-transparent" style={{ WebkitTextStroke: "2px rgba(67,99,122,0.32)" }}>
          {String(mi + 1).padStart(2, "0")}
        </div>
        <div className="font-mono text-[12.5px] tracking-[0.6em] text-[var(--dim)] text-right mt-2">ОТЧЁТНЫЙ МЕСЯЦ · {d.period.year}</div>
      </div>

      <div className="stagger max-w-[860px]">
        <div className="flex items-center gap-3 mb-6">
          <span className="h-[2px] w-10 bg-[var(--amber)]" />
          <span className="kicker">Отдел маркетинга · интерактивная презентация</span>
        </div>
        <h1 className="font-display font-extrabold leading-[0.95] text-[58px] xl:text-[86px]">
          {MONTHS_SHORT[mi].toUpperCase()}
          <span className="outline-word"> ’{yy}</span>
          <br />
          <span className="text-[32px] xl:text-[46px] font-bold text-[var(--muted)]">итоги работы · месяц / год</span>
        </h1>
        <p className="mt-6 max-w-[620px] text-[17px] leading-relaxed text-[var(--muted)]">
          Запросы по сегментам оборудования, динамика к прошлому году, цена лида,
          расходы Яндекс.Директ и планы. Данные редактируются,
          выводы пересчитываются автоматически.
        </p>
      </div>

      <div className="stagger flex items-stretch gap-0 border-t border-[var(--line)] pt-6 pb-2 max-w-[900px]">
        <div className="pr-10">
          <div className="kicker mb-3">запросов за месяц</div>
          <Ticker value={d.month.fact} className="font-display font-bold text-[50px] xl:text-[62px] leading-none text-[var(--amber)]" />
        </div>
        <div className="w-px bg-[var(--line2)] mx-2" />
        <div className="px-10">
          <div className="kicker mb-3">план выполнен</div>
          <Ticker value={a.fulfillment} format={(v) => `${v.toFixed(1).replace(".", ",")}%`} className="font-display font-bold text-[38px] leading-none" />
          <div className="mt-2.5"><DeltaPill value={a.monthYoY} /></div>
        </div>
        <div className="w-px bg-[var(--line2)] mx-2 hidden sm:block" />
        <div className="pl-10 hidden sm:block">
          <div className="kicker mb-3">директ за {MONTHS[mi].toLowerCase()}</div>
          <Ticker value={d.spend.cur[mi]} format={(v) => fmtM(v)} decimals={2} className="font-display font-bold text-[38px] leading-none text-[var(--teal)]" />
          <div className="mt-2"><DeltaPill value={deltaPct(d.spend.cur[mi], d.spend.prev[mi])} goodWhenDown /></div>
        </div>
      </div>

      <div className="font-mono text-[12.5px] text-[var(--dim)] flex items-center gap-2 shrink-0">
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
            <div className="panel-inset py-3.5 px-2">
              <div className="font-mono text-[11.5px] text-[var(--dim)] uppercase tracking-wider">план</div>
              <div className="font-display font-semibold text-[22px] mt-1.5">{fmt(m.plan)}</div>
            </div>
            <div className="panel-inset py-3.5 px-2 border-[rgba(194,106,0,0.45)]">
              <div className="font-mono text-[11.5px] text-[var(--amber)] uppercase tracking-wider">факт</div>
              <div className="font-display font-semibold text-[22px] mt-1.5 text-[var(--amber)]">{fmt(m.fact)}</div>
            </div>
            <div className="panel-inset py-3.5 px-2">
              <div className={`font-mono text-[11.5px] uppercase tracking-wider ${m.fact - m.plan >= 0 ? "text-[var(--teal)]" : "text-[var(--dim)]"}`}>
                {m.fact - m.plan >= 0 ? "перевыполнение" : "недобор"}
              </div>
              <div className={`font-display font-semibold text-[22px] mt-1.5 ${m.fact - m.plan >= 0 ? "text-[var(--teal)]" : "text-[var(--coral)]"}`}>
                {m.fact - m.plan >= 0 ? `+${fmt(m.fact - m.plan)}` : `−${fmt(m.plan - m.fact)}`}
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
                { label: `Факт · ${monthLabel(d)}`, v: m.fact, color: "linear-gradient(90deg,#e08e12,#ffb640)", text: "var(--amber)" },
                { label: `Факт · ${prevYearMonthLabel(d)}`, v: m.prevYearFact, color: "linear-gradient(90deg,#43637a,#7ba2b4)", text: "var(--steel)" },
                { label: `План · ${monthLabel(d)}`, v: m.plan, color: "linear-gradient(90deg,#0a6b5a,#14b396)", text: "var(--teal)" },
              ].map((r, i) => (
                <div key={r.label}>
                  <div className="flex items-baseline justify-between mb-2">
                    <span className="font-mono text-[12.5px] text-[var(--muted)] uppercase tracking-wider">{r.label}</span>
                    <span className="font-display font-semibold text-[24px]" style={{ color: r.text }}>{fmt(r.v)}</span>
                  </div>
                  <div className="h-[11px] rounded-[4px] bg-[rgba(12,34,38,0.12)] overflow-hidden">
                    <div className="h-full rounded-[4px]" style={{ width: bar(r.v), background: r.color, transition: `width 1.1s cubic-bezier(0.22,1,0.36,1) ${i * 140}ms` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="panel panel-hover p-5 flex items-center gap-5">
            <div className="font-display font-bold text-[30px] shrink-0" style={{ color: a.totalDelta >= 0 ? "var(--teal)" : "var(--coral)" }}>
              {a.totalDelta >= 0 ? "+" : "−"}{fmt(Math.abs(a.totalDelta))}
            </div>
            <p className="text-[15px] leading-snug text-[var(--muted)]">
              запросов сверх результата {MONTHS_GENITIVE[d.period.monthIndex]} {d.period.year - 1} — месячный прирост.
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
              { color: "#43637a", label: `тот же месяц ${d.period.year - 1}` },
            ]} />
            <span className="font-mono text-[12.5px] text-[var(--dim)]">Σ = {fmt(sum(d.month.segments.map((s) => s.fact)))} шт</span>
          </div>
          <div className="flex-1 overflow-y-auto min-h-0 pr-1">
            <SegmentBars segments={d.month.segments} />
          </div>
        </div>
        <div className="flex flex-col gap-4 min-h-0">
          <div className="panel panel-hover p-5">
            <div className="kicker mb-3 text-[var(--teal)]">лучшая динамика</div>
            <div className="flex items-center justify-between gap-3">
              <span className="font-display font-bold text-[34px] leading-none">{a.topSegment.code}</span>
              <DeltaPill value={a.topSegment.delta} />
            </div>
            <p className="text-[13.5px] text-[var(--muted)] mt-2.5 leading-snug">
              {fmt(a.topSegment.fact)} запросов — ставка на сегмент оправдана.
            </p>
          </div>
          <div className="panel panel-hover p-5">
            <div className="kicker mb-3">растут к прошлому году</div>
            <div className="flex items-baseline gap-2.5">
              <span className="font-display font-bold text-[40px] leading-none text-[var(--teal)]">
                {d.month.segments.filter((s) => s.fact >= s.prevYear).length}
              </span>
              <span className="font-display font-semibold text-[20px] text-[var(--muted)]">из {d.month.segments.length}</span>
            </div>
            <p className="text-[13.5px] text-[var(--muted)] mt-2.5 leading-snug">
              сегментов показали положительную динамику запросов г/г.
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
          <div className="flex justify-between font-mono text-[12.5px] mb-1.5">
            <span className="text-[var(--muted)]">{i + 1}. {s.code}</span>
            <span className="font-semibold text-[var(--amber)]">{((s.fact / total) * 100).toFixed(1).replace(".", ",")}%</span>
          </div>
          <div className="h-[7px] rounded-full bg-[rgba(12,34,38,0.12)] overflow-hidden">
            <div className="h-full rounded-full bg-[linear-gradient(90deg,#0a6b5a,#14b396)]"
              style={{ width: mounted ? `${(s.fact / total) * 100}%` : "0%", transition: `width 1s ease ${i * 130}ms` }} />
          </div>
        </div>
      ))}
      <p className="text-[13px] text-[var(--dim)] mt-1 leading-snug">
        Топ-3 сегмента дают <span className="text-[var(--ink)] font-mono">{share.toFixed(0)}%</span> всех запросов месяца.
      </p>
    </div>
  );
}

/* ---------- 03 · рабочие дни месяца ---------- */
export function SlideWeekdays({ d, a, onEditDays }: { d: DashboardData; a: Analysis; onEditDays?: () => void }) {
  const days = monthWorkdays(d);
  const planTotal = sum(days.map((x) => x.plan));
  const factTotal = sum(days.map((x) => x.fact));
  const totalPct = planTotal ? ((factTotal - planTotal) / planTotal) * 100 : 0;
  const bestPoint = days.reduce((m, x) => (x.fact > m.fact ? x : m), days[0]);
  return (
    <SlideShell num="03" kicker="ритм месяца" title={<>Распределение запросов по рабочим дням месяца</>}
      chip={<Chip>{`Пик — ${bestPoint.full.toLowerCase()}: ${bestPoint.fact} запросов`}</Chip>}>
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] gap-5 h-full min-h-0">
        <div className="panel p-5 flex flex-col min-h-0">
          <div className="flex items-center justify-between mb-3 shrink-0">
            <Legend items={[
              { color: "#7ba2b4", label: "план / день" },
              { color: "var(--amber)", label: "факт / день" },
            ]} />
            <div className="flex items-center gap-3.5">
              <span className="font-mono text-[12.5px] text-[var(--dim)] hidden xl:inline">все {days.length} раб. дней · {monthLabel(d).toLowerCase()}</span>
              {onEditDays && (
                <button className="btn !py-1.5 !px-3 !text-[11.5px]" onClick={onEditDays} title="Ввести план и факт по каждому рабочему дню">
                  <IconEdit size={13} /> ввести по дням
                </button>
              )}
            </div>
          </div>
          <div className="flex-1 min-h-0">
            <WeekBars
              labels={days.map((x) => x.label)}
              subLabels={days.map((x) => x.sub)}
              fullLabels={days.map((x) => x.full)}
              plan={days.map((x) => x.plan)}
              fact={days.map((x) => x.fact)}
              height={280}
            />
          </div>
        </div>
        <div className="flex flex-col gap-4 min-h-0">
          <div className="panel panel-hover p-5">
            <div className="kicker mb-2">пиковый день месяца</div>
            <div className="font-display font-bold text-[26px] leading-tight">{bestPoint.full}</div>
            <div className="font-mono text-[14.5px] text-[var(--amber)] mt-1.5">{bestPoint.fact} запросов · план {bestPoint.plan}</div>
          </div>
          <div className="panel panel-hover p-5">
            <div className="kicker mb-2">слабое место</div>
            <div className="font-display font-bold text-[28px]">{a.weakWorkday.name}</div>
            <p className="text-[13.5px] text-[var(--muted)] mt-2 leading-snug">
              факт <span className="font-mono text-[var(--coral)]">{a.weakWorkday.value}</span> против плана{" "}
              <span className="font-mono">{a.weakWorkday.plan}</span> — усиливаем ретаргетинг середины недели.
            </p>
          </div>
          <div className="panel panel-hover p-5 flex-1">
            <div className="kicker mb-2">итог по будням</div>
            <div className="font-display font-bold text-[28px] leading-none">
              {fmt(factTotal)} <span className="text-[16px] font-semibold text-[var(--muted)]">/ {fmt(planTotal)}</span>
            </div>
            <div className="mt-2"><DeltaPill value={totalPct} /></div>
            <p className="text-[13.5px] text-[var(--muted)] mt-2.5 leading-snug">
              факт против суммарного плана за {days.length} рабочих дней месяца.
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
  return (
    <SlideShell num="04" kicker="эффективность" title={<>Средняя цена лида · г/г</>}
      chip={<Chip>{a.leadDelta <= 0
        ? `Лид дешевле на ${Math.abs(a.leadDelta).toFixed(1).replace(".", ",")}% к прошлому году`
        : `Лид дороже на ${a.leadDelta.toFixed(1).replace(".", ",")}% — продолжаем оптимизацию кампаний`}</Chip>}>
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-5 h-full min-h-0">
        <div className="panel p-7 flex flex-col justify-center gap-10">
          {[
            { label: `${monthLabel(d)}`, v: m.leadPrice, color: "linear-gradient(90deg,#e08e12,#ffb640)", text: "var(--amber)", big: true },
            { label: prevYearMonthLabel(d), v: m.leadPricePrevYear, color: "linear-gradient(90deg,#43637a,#7ba2b4)", text: "var(--steel)", big: false },
          ].map((r, i) => (
            <div key={r.label}>
              <div className="flex items-end justify-between mb-2.5">
                <span className="kicker">{r.label}</span>
                <div className="flex items-center gap-3.5">
                  <Ticker value={r.v} format={fmtMoney}
                    className={`font-display font-bold leading-none ${r.big ? "text-[46px] xl:text-[56px]" : "text-[30px]"}`} />
                  {r.big && <DeltaPill value={a.leadDelta} goodWhenDown className="mb-2" />}
                </div>
              </div>
              <div className="h-[14px] rounded-[5px] bg-[rgba(12,34,38,0.12)] overflow-hidden">
                <div className="h-full rounded-[5px]" style={{
                  width: mounted ? `${(r.v / maxP) * 100}%` : "0%",
                  background: r.color,
                  transition: `width 1.15s cubic-bezier(0.22,1,0.36,1) ${i * 160}ms`,
                }} />
              </div>
            </div>
          ))}
          <p className="text-[13.5px] text-[var(--dim)] leading-snug">
            Цена лида — средневзвешенная по всем каналам привлечения (Директ, SEO, маркетплейсы, выставки).
          </p>
        </div>
        <div className="flex flex-col gap-4 min-h-0">
          <div className="panel panel-hover p-7 flex-1 flex flex-col justify-center">
            <div className="kicker mb-3.5">динамика г/г</div>
            <div className="flex items-center gap-4 flex-wrap">
              <span className="font-display font-bold text-[46px] leading-none" style={{ color: a.leadDelta <= 0 ? "var(--teal)" : "var(--coral)" }}>
                {fmtDelta(a.leadDelta)}
              </span>
              <DeltaPill value={a.leadDelta} goodWhenDown />
            </div>
            <p className="text-[15px] text-[var(--muted)] mt-5 leading-relaxed">
              {a.leadDelta <= 0
                ? <>За каждый лид платим на <span className="font-mono font-semibold text-[var(--teal)]">{fmtMoney(Math.abs(m.leadPricePrevYear - m.leadPrice))}</span> меньше, чем годом ранее — при том же качестве обращений.</>
                : <>Лид подорожал на <span className="font-mono font-semibold text-[var(--coral)]">{fmtMoney(Math.abs(m.leadPrice - m.leadPricePrevYear))}</span> к прошлому году — продолжаем оптимизацию кампаний.</>}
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
                fmtPoint={(v) => fmt1(v)}
                showValues
              />
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-4 min-h-0">
          <div className="panel panel-hover p-5">
            <div className="kicker mb-2">итого за {upto} мес · {d.period.year}</div>
            <div className="flex items-center gap-3">
              <Ticker value={a.spendYTD} format={(v) => fmtM(v)} decimals={2} className="font-display font-bold text-[30px] leading-none text-[var(--amber)]" />
              <DeltaPill value={a.spendDelta} goodWhenDown />
            </div>
            <div className="font-mono text-[12.5px] text-[var(--dim)] mt-2.5">за тот же период {d.period.year - 1}: {fmtM(a.spendYTDPrev)}</div>
          </div>
          <div className="panel panel-hover p-5">
            <div className="kicker mb-2">средний бюджет / мес · {d.period.year}</div>
            <div className="font-display font-bold text-[30px] leading-none">{fmtM(a.avgMonthlySpend)}</div>
            <div className="font-mono text-[12.5px] text-[var(--dim)] mt-2.5">пик {d.period.year - 1} года: {a.bestSpendMonth.name.toLowerCase()} · {fmt1(a.bestSpendMonth.value)} млн</div>
          </div>
          <div className="panel panel-hover p-5 flex-1">
            <div className="kicker mb-2">стоимость запроса</div>
            <p className="text-[14px] text-[var(--muted)] leading-relaxed">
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
                fmtPoint={(v) => v >= 1000 ? `${fmt1(v / 1000)}к` : String(Math.round(v))}
                showValues
              />
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-4 min-h-0">
          <div className="panel panel-hover p-5">
            <div className="kicker mb-2">накоплено за {upto} мес</div>
            <div className="flex items-center gap-3">
              <Ticker value={a.reqYTD} className="font-display font-bold text-[30px] leading-none text-[var(--teal)]" />
              <DeltaPill value={a.reqDelta} />
            </div>
            <div className="font-mono text-[12.5px] text-[var(--dim)] mt-2.5">{d.period.year - 1}: {fmt(a.reqYTDPrev)} шт за тот же период</div>
          </div>
          <div className="panel panel-hover p-5">
            <div className="kicker mb-2">прогноз полного года</div>
            <div className="flex items-center gap-3">
              <span className="font-display font-bold text-[30px] leading-none">{fmt(yearForecast)}</span>
              <DeltaPill value={fcDelta} />
            </div>
            <div className="font-mono text-[12.5px] text-[var(--dim)] mt-2.5">итог {d.period.year - 1}: {fmt(prevFull)} шт</div>
          </div>
          <div className="panel panel-hover p-5 flex-1">
            <div className="kicker mb-2">средний темп</div>
            <p className="text-[14px] text-[var(--muted)] leading-relaxed">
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
function buildLevers(d: DashboardData, a: Analysis) {
  const nm = d.nextMonth;
  const increment = Math.max(0, nm.plan - nm.prevYearFact);
  const segs = d.month.segments.map((s) => ({ ...s, delta: deltaPct(s.fact, s.prevYear) }));
  const top = [...segs].filter((s) => s.delta > 0).sort((x, y) => y.delta - x.delta).slice(0, 2);
  const segPot = top.reduce((acc, s) => acc + Math.round((s.prevYear * s.delta) / 100), 0);
  const leadPot = a.leadDelta < 0 ? Math.round((nm.prevYearFact * Math.abs(a.leadDelta)) / 100) : 0;
  const weakShort = WEEKDAYS[WEEKDAYS_FULL.indexOf(a.weakWorkday.name)] ?? "";
  const weakDays = monthWorkdays(d).filter((w) => w.label === weakShort).length;
  const weakPot = Math.max(0, Math.round((a.avgWorkday - a.weakWorkday.value) * weakDays));

  const pots: { name: string; val: number }[] = [];
  if (segPot > 0) pots.push({ name: `моментум лидер-сегментов ${top.map((s) => `«${s.code}»`).join(" + ")}`, val: segPot });
  if (leadPot > 0) pots.push({ name: `лид дешевле (${fmtDelta(a.leadDelta)}) — больше лидов при том же бюджете`, val: leadPot });
  if (weakPot > 0) pots.push({ name: `подтягивание «${a.weakWorkday.name.toLowerCase()}» до среднего дня`, val: weakPot });

  const potSum = pots.reduce((s, p) => s + p.val, 0);
  const k = potSum > 0 ? Math.min(1, increment / potSum) : 0;
  const levers = pots.map((p) => ({ ...p, val: Math.round(p.val * k) }));
  const diff = increment - levers.reduce((s, p) => s + p.val, 0);
  if (diff > 0) levers.push({ name: "резерв: новые кампании, сезонность, креативы", val: diff });
  else if (diff < 0 && levers.length) levers[levers.length - 1].val = Math.max(0, levers[levers.length - 1].val + diff);
  return { increment, levers };
}

export function SlideNextMonth({ d, a }: { d: DashboardData; a: Analysis }) {
  const mounted = useMounted();
  const nm = d.nextMonth;
  const nmLabel = nextMonthLabel(d);
  const nmMi = (d.period.monthIndex + 1) % 12;
  const prevLabel = `${nmLabel.split(" ")[0]} ${d.period.year - 1}`;
  const prevGen = `${MONTHS_GENITIVE[nmMi]} ${d.period.year - 1}`;
  const base = Math.max(nm.plan, nm.prevYearFact, a.nextForecast);
  const { increment, levers } = buildLevers(d, a);
  const rows = [
    { label: `Факт · ${prevLabel}`, v: nm.prevYearFact, color: "linear-gradient(90deg,#43637a,#7ba2b4)", text: "var(--steel)" },
    { label: `План · ${nmLabel}`, v: nm.plan, color: "linear-gradient(90deg,#e08e12,#ffb640)", text: "var(--amber)" },
    { label: "Прогноз факта*", v: a.nextForecast, color: "linear-gradient(90deg,#0a6b5a,#14b396)", text: "var(--teal)" },
  ];
  return (
    <SlideShell num="07" kicker="взгляд вперёд" title={<>Планы по запросам · {nmLabel}</>}
      chip={<Chip>{`План ${fmt(nm.plan)} шт — это ${fmtDelta(a.nextDelta)} к факту ${prevGen}`}</Chip>}>
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-5 h-full min-h-0">
        <div className="panel p-6 flex flex-col justify-center gap-7">
          {rows.map((r, i) => (
            <div key={r.label}>
              <div className="flex items-baseline justify-between mb-2.5">
                <span className="kicker">{r.label}</span>
                <span className="font-display font-bold text-[32px] leading-none" style={{ color: r.text }}>{fmt(r.v)}</span>
              </div>
              <div className="h-[14px] rounded-[5px] bg-[rgba(12,34,38,0.12)] overflow-hidden">
                <div className="h-full rounded-[4px]" style={{
                  width: mounted ? `${(r.v / base) * 100}%` : "0%",
                  background: r.color,
                  transition: `width 1.15s cubic-bezier(0.22,1,0.36,1) ${i * 150}ms`,
                }} />
              </div>
            </div>
          ))}
          <p className="text-[13px] text-[var(--dim)] leading-snug">
            * прогноз факта — план, умноженный на коэффициент выполнения плана отчётного месяца ({a.fulfillment.toFixed(0)}%).
          </p>
        </div>
        <div className="flex flex-col gap-4 min-h-0">
          <div className="panel panel-hover p-6">
            <div className="kicker mb-3">амбиция плана</div>
            <div className="flex items-center gap-4">
              <span className="font-display font-bold text-[36px] leading-none">{fmtDelta(a.nextDelta)}</span>
              <DeltaPill value={a.nextDelta} />
            </div>
            {increment > 0 ? (
              <div className="mt-3.5">
                <div className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--dim)] mb-2.5">
                  +{fmt(increment)} шт к {prevGen} — за счёт чего
                </div>
                <div className="flex flex-col gap-2">
                  {levers.map((l) => (
                    <div key={l.name} className="flex items-baseline justify-between gap-3">
                      <span className="text-[12px] leading-snug text-[var(--muted)]">{l.name}</span>
                      <span className="font-mono text-[12px] font-semibold text-[var(--teal)] whitespace-nowrap">+{fmt(l.val)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-[13px] text-[var(--muted)] mt-3 leading-snug">
                план не выше уровня прошлого года — достигается текущими каналами.
              </p>
            )}
          </div>
          <div className="panel panel-hover p-6 flex-1 flex flex-col justify-center">
            <div className="kicker mb-3">прогноз факта</div>
            <div className="font-display font-bold text-[44px] leading-none text-[var(--teal)]">{fmt(a.nextForecast)}</div>
            <p className="text-[13.5px] text-[var(--muted)] mt-3.5 leading-snug">
              запросов при сохранении текущей конверсии плана в факт ({a.fulfillment.toFixed(0).replace(".", ",")}%).
            </p>
          </div>
        </div>
      </div>
    </SlideShell>
  );
}

/* ---------- 08 · выводы ---------- */
export function SlideInsights({ d, a }: { d: DashboardData; a: Analysis }) {
  const tones = {
    good: { dot: "var(--teal)", border: "border-[rgba(8,122,102,0.45)]" },
    bad: { dot: "var(--coral)", border: "border-[rgba(207,58,37,0.45)]" },
    neutral: { dot: "var(--amber)", border: "border-[rgba(194,106,0,0.4)]" },
  } as const;
  return (
    <SlideShell num="08" kicker="аналитика" title={<>Автоматические выводы по отчёту</>}
      chip={<Chip>Пересчитываются при каждом изменении данных (клавиша E)</Chip>}>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 h-full min-h-0 content-start stagger overflow-y-auto pr-1">
        {a.insights.map((ins, i) => (
          <article key={i} className={`panel panel-hover p-5 border ${tones[ins.tone].border}`}>
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ background: tones[ins.tone].dot, boxShadow: `0 0 10px ${tones[ins.tone].dot}` }} />
              <span className="font-mono text-[12px] uppercase tracking-[0.2em] text-[var(--dim)]">
                {ins.tone === "good" ? "позитив" : ins.tone === "bad" ? "риск" : "наблюдение"} · {String(i + 1).padStart(2, "0")}
              </span>
            </div>
            <p className="text-[15px] leading-relaxed text-[var(--ink)]">{ins.text}</p>
          </article>
        ))}
      </div>
      <div className="hairline-x mt-4 shrink-0" />
      <div className="flex items-center justify-between mt-3 shrink-0">
        <span className="font-mono text-[12.5px] text-[var(--dim)]">
          Сформировано автоматически · {monthLabel(d).toLowerCase()} · данных точек: {8 + 14 + 24 + 4}
        </span>
        <span className="font-mono text-[12.5px] text-[var(--muted)]">Экспорт в PDF — кнопка в шапке или <span className="kbd">Ctrl+P</span></span>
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
