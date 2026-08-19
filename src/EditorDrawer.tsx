import React from "react";
import {
  DashboardData, DEFAULT_DATA, MONTHS, MONTHS_SHORT, WEEKDAYS, SEGMENT_NAMES,
} from "./data";
import { IconClose, IconReset } from "./icons";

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

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="mb-6">
      <div className="flex items-baseline justify-between mb-3">
        <h3 className="font-display font-semibold text-[13px] text-[var(--amber2)] tracking-wide uppercase">{title}</h3>
        {hint && <span className="font-mono text-[10px] text-[var(--dim)]">{hint}</span>}
      </div>
      {children}
    </section>
  );
}

export function EditorDrawer({ open, onClose, data, setData }: {
  open: boolean; onClose: () => void;
  data: DashboardData; setData: React.Dispatch<React.SetStateAction<DashboardData>>;
}) {
  const up = (fn: (d: DashboardData) => void) =>
    setData((prev) => {
      const d = structuredClone(prev);
      fn(d);
      return d;
    });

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
                  onChange={(e) => up((d) => { d.period.monthIndex = parseInt(e.target.value, 10); })}
                >
                  {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--dim)]">Год</span>
                <select
                  value={data.period.year}
                  onChange={(e) => up((d) => { d.period.year = parseInt(e.target.value, 10); })}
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

          <Section title="Дни недели" hint="среднее запросов/день">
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
