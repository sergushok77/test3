import React, { useEffect } from "react";
import {
  DashboardData, DEFAULT_DATA, MONTHS, MONTHS_SHORT, WEEKDAYS, SEGMENT_NAMES,
  monthWorkdays, generateMonthDays, monthLabel, fmt,
} from "./data";
import { IconClose, IconReset, IconSpark } from "./icons";

function Num({ label, value, onChange, step = 1, wide = false }: {
  label: string; value: number; onChange: (v: number) => void; step?: number; wide?: boolean;
}) {
  return (
    <label className={`flex flex-col gap-1 min-w-0 ${wide ? "col-span-2" : ""}`}>
      <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--dim)] truncate">{label}</span>
      <input
        type="number"
        value={Number.isFinite(value) ? value : 0}
        step={step}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
      />
    </label>
  );
}

function Section({ title, hint, id, children }: { title: string; hint?: string; id?: string; children: React.ReactNode }) {
  return (
    <section className="mb-6 scroll-mt-3" id={id}>
      <div className="flex items-baseline justify-between mb-3 gap-3">
        <h3 className="font-display font-semibold text-[13px] text-[var(--amber2)] tracking-wide uppercase">{title}</h3>
        {hint && <span className="font-mono text-[10px] text-[var(--dim)] text-right">{hint}</span>}
      </div>
      {children}
    </section>
  );
}

export function EditorDrawer({ open, onClose, data, setData, focus }: {
  open: boolean; onClose: () => void;
  data: DashboardData; setData: React.Dispatch<React.SetStateAction<DashboardData>>;
  focus?: string | null;
}) {
  const up = (fn: (d: DashboardData) => void) =>
    setData((prev) => {
      const d = structuredClone(prev);
      fn(d);
      return d;
    });

  const dayRows = monthWorkdays(data);
  const dayPlanSum = dayRows.reduce((s, x) => s + x.plan, 0);
  const dayFactSum = dayRows.reduce((s, x) => s + x.fact, 0);

  const setDay = (i: number, field: "plan" | "fact", v: number) =>
    setData((prev) => {
      const base = prev.month.days && prev.month.days.length === dayRows.length
        ? prev.month.days
        : generateMonthDays(prev);
      const arr = base.map((x) => ({ ...x }));
      arr[i] = { ...arr[i], [field]: Math.max(0, v) };
      return { ...prev, month: { ...prev.month, days: arr } };
    });

  const autoFillDays = () =>
    setData((prev) => ({ ...prev, month: { ...prev.month, days: generateMonthDays(prev) } }));

  useEffect(() => {
    if (open && focus) {
      const t = setTimeout(() => {
        document.getElementById(focus)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 480);
      return () => clearTimeout(t);
    }
  }, [open, focus]);

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-[2px] transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        onClick={onClose}
      />
      <aside
        className={`fixed top-0 right-0 bottom-0 z-50 w-full max-w-[460px] bg-[var(--bg2)] border-l border-[var(--line2)] shadow-[-30px_0_60px_rgba(23,40,44,0.22)] transition-transform duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${open ? "translate-x-0" : "translate-x-full"}`}
        role="dialog" aria-label="Редактор данных"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--line)]">
          <div>
            <div className="font-display font-bold text-[15px]">Ввод статистики</div>
            <div className="font-mono text-[10.5px] text-[var(--dim)] mt-0.5">изменения сразу пересчитывают отчёт</div>
          </div>
          <div className="flex items-center gap-2">
            <button className="btn" onClick={() => setData(structuredClone(DEFAULT_DATA))} title="Сбросить к демо-данным">
              <IconReset size={14} /> Сброс
            </button>
            <button className="btn" onClick={onClose} aria-label="Закрыть">
              <IconClose size={14} />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto h-[calc(100%-65px)] px-5 py-5">
          <Section title="Отчётный период">
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--dim)]">Месяц</span>
                <select
                  value={data.period.monthIndex}
                  onChange={(e) => up((d) => { d.period.monthIndex = parseInt(e.target.value, 10); d.month.days = undefined; })}
                >
                  {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--dim)]">Год</span>
                <select
                  value={data.period.year}
                  onChange={(e) => up((d) => { d.period.year = parseInt(e.target.value, 10); d.month.days = undefined; })}
                >
                  {[2023, 2024, 2025, 2026, 2027].map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
              </label>
            </div>
          </Section>

          <Section title="Запросы за месяц" hint="шт">
            <div className="grid grid-cols-3 gap-3">
              <Num label="План" value={data.month.plan} onChange={(v) => up((d) => { d.month.plan = v; })} />
              <Num label="Факт" value={data.month.fact} onChange={(v) => up((d) => { d.month.fact = v; })} />
              <Num label="Факт год назад" value={data.month.prevYearFact} onChange={(v) => up((d) => { d.month.prevYearFact = v; })} />
            </div>
          </Section>

          <Section title="Сегменты оборудования" hint="факт / прошлый год, шт">
            <div className="flex flex-col gap-2">
              {data.month.segments.map((s, i) => (
                <div key={s.code} className="grid items-end gap-2" style={{ gridTemplateColumns: "96px 1fr 1fr" }}>
                  <div className="pb-2 leading-tight">
                    <div className="font-display font-semibold text-[12px]">{s.code}</div>
                    <div className="text-[9.5px] text-[var(--dim)] truncate">{SEGMENT_NAMES[s.code]}</div>
                  </div>
                  <Num label="Факт" value={s.fact} onChange={(v) => up((d) => { d.month.segments[i].fact = v; })} />
                  <Num label="Год назад" value={s.prevYear} onChange={(v) => up((d) => { d.month.segments[i].prevYear = v; })} />
                </div>
              ))}
            </div>
          </Section>

          <Section title="Дни недели" hint="среднее запросов/день · база для авто-заполнения">
            <div className="grid grid-cols-2 gap-x-4 gap-y-2">
              {WEEKDAYS.map((w, i) => (
                <div key={w} className="grid items-end gap-2" style={{ gridTemplateColumns: "30px 1fr 1fr" }}>
                  <span className="font-mono text-[11px] text-[var(--muted)] pb-2">{w}</span>
                  <Num label="План" value={data.month.weekPlan[i]} onChange={(v) => up((d) => { d.month.weekPlan[i] = v; })} />
                  <Num label="Факт" value={data.month.weekFact[i]} onChange={(v) => up((d) => { d.month.weekFact[i] = v; })} />
                </div>
              ))}
            </div>
          </Section>

          <Section id="ed-days" title="Каждый рабочий день" hint={`${monthLabel(data).toLowerCase()} · план / факт, шт`}>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="font-mono text-[10px] text-[var(--dim)] leading-snug">
                правьте любой день — график и итоги пересчитаются сразу
              </span>
              <button className="btn !py-1 !px-2.5 !text-[10.5px] shrink-0" onClick={autoFillDays} title="Сформировать значения из средних по дням недели">
                <IconSpark size={12} /> авто-заполнение
              </button>
            </div>
            <div className="grid gap-[3px]">
              <div className="grid grid-cols-[84px_1fr_1fr_50px] gap-2 px-2 font-mono text-[9.5px] uppercase tracking-wider text-[var(--dim)]">
                <span>день</span><span>план</span><span>факт</span><span className="text-right">Δ</span>
              </div>
              {dayRows.map((p, i) => {
                const diff = p.fact - p.plan;
                return (
                  <div
                    key={`${p.sub}-${i}`}
                    className="grid grid-cols-[84px_1fr_1fr_50px] gap-2 items-center rounded-md px-2 py-[2px] transition-colors hover:bg-[rgba(194,106,0,0.06)]"
                  >
                    <span className="font-mono text-[11px] text-[var(--muted)]">
                      <span className="text-[var(--ink)]">{p.label}</span> {p.sub}
                    </span>
                    <input
                      type="number"
                      value={Number.isFinite(p.plan) ? p.plan : 0}
                      onChange={(e) => setDay(i, "plan", parseFloat(e.target.value) || 0)}
                      className="!px-2 !py-[5px] text-[12px]"
                    />
                    <input
                      type="number"
                      value={Number.isFinite(p.fact) ? p.fact : 0}
                      onChange={(e) => setDay(i, "fact", parseFloat(e.target.value) || 0)}
                      className="!px-2 !py-[5px] text-[12px]"
                    />
                    <span className={`font-mono text-[11px] text-right ${diff >= 0 ? "text-[var(--teal)]" : "text-[var(--coral)]"}`}>
                      {diff >= 0 ? "+" : ""}{diff}
                    </span>
                  </div>
                );
              })}
              <div className="grid grid-cols-[84px_1fr_1fr_50px] gap-2 items-center rounded-md px-2 py-[7px] mt-1 panel-inset !rounded-md">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--muted)]">итог</span>
                <span className="font-mono text-[12.5px] font-semibold">{fmt(dayPlanSum)}</span>
                <span className="font-mono text-[12.5px] font-semibold text-[var(--amber)]">{fmt(dayFactSum)}</span>
                <span className={`font-mono text-[11.5px] text-right font-semibold ${dayFactSum - dayPlanSum >= 0 ? "text-[var(--teal)]" : "text-[var(--coral)]"}`}>
                  {dayFactSum - dayPlanSum >= 0 ? "+" : ""}{dayFactSum - dayPlanSum}
                </span>
              </div>
            </div>
          </Section>

          <Section title="Цена лида" hint="₽">
            <div className="grid grid-cols-2 gap-3">
              <Num label="Текущий месяц" value={data.month.leadPrice} onChange={(v) => up((d) => { d.month.leadPrice = v; })} step={10} />
              <Num label="Год назад" value={data.month.leadPricePrevYear} onChange={(v) => up((d) => { d.month.leadPricePrevYear = v; })} step={10} />
            </div>
          </Section>

          <Section title="Расходы Яндекс.Директ" hint="млн ₽ по месяцам">
            <MonthRow
              label={`Факт ${data.period.year}`}
              values={data.spend.cur}
              onChange={(i, v) => up((d) => { d.spend.cur[i] = v; })}
              activeUpTo={data.period.monthIndex}
            />
            <div className="h-2.5" />
            <MonthRow
              label={`Факт ${data.period.year - 1}`}
              values={data.spend.prev}
              onChange={(i, v) => up((d) => { d.spend.prev[i] = v; })}
            />
          </Section>

          <Section title="Запросы за год" hint="шт по месяцам">
            <MonthRow
              label={`Факт ${data.period.year}`}
              values={data.requestsYear.cur}
              onChange={(i, v) => up((d) => { d.requestsYear.cur[i] = v; })}
              activeUpTo={data.period.monthIndex}
            />
            <div className="h-2.5" />
            <MonthRow
              label={`Факт ${data.period.year - 1}`}
              values={data.requestsYear.prev}
              onChange={(i, v) => up((d) => { d.requestsYear.prev[i] = v; })}
            />
          </Section>

          <Section title="План следующего месяца" hint="шт">
            <div className="grid grid-cols-2 gap-3">
              <Num label="План" value={data.nextMonth.plan} onChange={(v) => up((d) => { d.nextMonth.plan = v; })} />
              <Num label="Факт год назад" value={data.nextMonth.prevYearFact} onChange={(v) => up((d) => { d.nextMonth.prevYearFact = v; })} />
            </div>
          </Section>

          <div className="panel-inset p-3.5 mb-2">
            <p className="font-mono text-[10.5px] leading-relaxed text-[var(--dim)]">
              Данные сохраняются в браузере автоматически. «Сброс» вернёт демонстрационный набор.
              Месяцы текущего года после отчётного используются для прогноза (пунктир на графиках).
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}

function MonthRow({ label, values, onChange, activeUpTo }: {
  label: string; values: number[]; onChange: (i: number, v: number) => void; activeUpTo?: number;
}) {
  return (
    <div>
      <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--muted)] mb-1.5">{label}</div>
      <div className="grid grid-cols-6 gap-1.5">
        {values.map((v, i) => (
          <label key={i} className="flex flex-col gap-0.5">
            <span className={`font-mono text-[9px] text-center ${activeUpTo !== undefined && i > activeUpTo ? "text-[var(--dim)] opacity-50" : "text-[var(--dim)]"}`}>
              {MONTHS_SHORT[i]}
            </span>
            <input
              type="number"
              step={0.01}
              value={Number.isFinite(v) ? v : 0}
              onChange={(e) => onChange(i, parseFloat(e.target.value) || 0)}
              className="!px-1 !py-1 text-[11px] text-center"
            />
          </label>
        ))}
      </div>
    </div>
  );
}
