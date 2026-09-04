/* Модель данных дашборда отдела маркетинга */

export interface Segment {
  code: string;
  name: string;
  fact: number; // текущий отчётный месяц
  prevYear: number; // тот же месяц годом ранее
}

export interface DashboardData {
  period: { monthIndex: number; year: number };
  month: {
    plan: number;
    fact: number;
    prevYearFact: number; // факт того же месяца годом ранее
    segments: Segment[];
    weekPlan: number[]; // Пн..Вс, среднее за день
    weekFact: number[];
    days?: { plan: number; fact: number }[]; // по каждому рабочему дню месяца (если нет — авто из средних)
    leadPrice: number; // ₽ за лид
    leadPricePrevYear: number;
  };
  spend: { cur: number[]; prev: number[] }; // 12 мес, млн ₽, Яндекс.Директ
  requestsYear: { cur: number[]; prev: number[] }; // 12 мес, шт
  nextMonth: { plan: number; prevYearFact: number };
}

export const MONTHS = [
  "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
  "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь",
];
export const MONTHS_SHORT = ["Янв", "Фев", "Мар", "Апр", "Май", "Июн", "Июл", "Авг", "Сен", "Окт", "Ноя", "Дек"];
/* склонения: «к августу…», «сверх результата августа…» */
export const MONTHS_DATIVE = ["январю", "февралю", "марту", "апрелю", "маю", "июню", "июлю", "августу", "сентябрю", "октябрю", "ноябрю", "декабрю"];
export const MONTHS_GENITIVE = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
export const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
export const WEEKDAYS_FULL = ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота", "Воскресенье"];

/* ---------- календарь рабочих дней месяца ---------- */
export interface WorkdayPoint {
  label: string; // «Пн 04.08»
  full: string; // «Понедельник, 04.08»
  wd: number; // 0 = Пн … 4 = Пт
  day: number;
}

export function workdaysOf(monthIndex: number, year: number): WorkdayPoint[] {
  const last = new Date(year, monthIndex + 1, 0).getDate();
  const out: WorkdayPoint[] = [];
  for (let d = 1; d <= last; d++) {
    const g = new Date(year, monthIndex, d).getDay(); // 0 = Вс
    if (g === 0 || g === 6) continue;
    const dd = String(d).padStart(2, "0");
    const mm = String(monthIndex + 1).padStart(2, "0");
    out.push({
      label: `${WEEKDAYS[g - 1]} ${dd}.${mm}`,
      full: `${WEEKDAYS_FULL[g - 1]}, ${dd}.${mm}`,
      wd: g - 1,
      day: d,
    });
  }
  return out;
}

/* детерминированный «дневной шум» вокруг среднего по дню недели (0.85…1.15) */
function dayFactor(day: number, monthIndex: number, year: number, salt: number): number {
  let h = (day * 374761393 + (monthIndex + 1) * 668265263 + year * 1274126177 + salt * 974634211) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  h = (h ^ (h >>> 16)) >>> 0;
  return 0.85 + (h / 4294967295) * 0.3;
}

/* дневной ряд по всем рабочим дням месяца на основе среднего по дню недели */
export function dailySeries(monthIndex: number, year: number, weekAvg: number[], salt: number): number[] {
  return workdaysOf(monthIndex, year).map((p) =>
    Math.max(0, Math.round((weekAvg[p.wd] ?? 0) * dayFactor(p.day, monthIndex, year, salt)))
  );
}

export const SEGMENT_NAMES: Record<string, string> = {
  ВК: "Крановые весы",
  ВП: "Платформенные весы",
  РД: "Вагонные весы",
  ПОТОК: "Бункерные весы",
  Терминалы: "Весовые терминалы",
  Датчики: "Тензодатчики",
  Дозаторы: "Весовые дозаторы",
  ВА: "Автомобильные весы",
};

export const DEFAULT_DATA: DashboardData = {
  period: { monthIndex: 4, year: 2025 },
  month: {
    plan: 2200,
    fact: 2148,
    prevYearFact: 1793,
    segments: [
      { code: "ВК", name: SEGMENT_NAMES["ВК"], fact: 438, prevYear: 372 },
      { code: "ВП", name: SEGMENT_NAMES["ВП"], fact: 316, prevYear: 296 },
      { code: "РД", name: SEGMENT_NAMES["РД"], fact: 268, prevYear: 243 },
      { code: "ПОТОК", name: SEGMENT_NAMES["ПОТОК"], fact: 391, prevYear: 275 },
      { code: "Терминалы", name: SEGMENT_NAMES["Терминалы"], fact: 235, prevYear: 219 },
      { code: "Датчики", name: SEGMENT_NAMES["Датчики"], fact: 204, prevYear: 151 },
      { code: "Дозаторы", name: SEGMENT_NAMES["Дозаторы"], fact: 176, prevYear: 139 },
      { code: "ВА", name: SEGMENT_NAMES["ВА"], fact: 120, prevYear: 98 },
    ],
    weekPlan: [96, 104, 98, 106, 92, 26, 14],
    weekFact: [103, 97, 111, 99, 84, 22, 11],
    leadPrice: 1240,
    leadPricePrevYear: 1385,
  },
  spend: {
    cur: [1.62, 1.48, 1.71, 1.55, 1.83, 0, 0, 0, 0, 0, 0, 0],
    prev: [1.78, 1.65, 1.82, 1.74, 1.96, 1.71, 1.58, 1.49, 1.87, 2.02, 1.94, 1.76],
  },
  requestsYear: {
    cur: [1612, 1487, 1954, 1876, 2148, 0, 0, 0, 0, 0, 0, 0],
    prev: [1420, 1355, 1610, 1544, 1793, 1498, 1312, 1265, 1705, 1884, 1742, 1518],
  },
  nextMonth: { plan: 2350, prevYearFact: 1498 },
};

/* ---------- форматирование ---------- */
const nf = new Intl.NumberFormat("ru-RU");
const nf1 = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 1, minimumFractionDigits: 0 });

export const fmt = (v: number) => nf.format(Math.round(v));
export const fmt1 = (v: number) => nf1.format(v);
export const fmtMoney = (v: number) => `${nf.format(Math.round(v))} ₽`;
export const fmtM = (v: number) => `${nf1.format(v).replace(",", ",")} млн ₽`;

export function deltaPct(cur: number, base: number): number {
  if (!base) return 0;
  return ((cur - base) / base) * 100;
}
export const fmtDelta = (v: number) => `${v > 0 ? "+" : ""}${nf1.format(v).replace(",0", "")}%`;

/* ---------- дневной ряд по всем рабочим дням отчётного месяца ---------- */
/* авто-значения по каждому рабочему дню — из средних по дням недели (детерминированно) */
export function generateMonthDays(d: DashboardData): { plan: number; fact: number }[] {
  const planSeries = dailySeries(d.period.monthIndex, d.period.year, d.month.weekPlan, 11);
  const factSeries = dailySeries(d.period.monthIndex, d.period.year, d.month.weekFact, 29);
  return planSeries.map((plan, i) => ({ plan, fact: factSeries[i] }));
}

export function monthWorkdays(d: DashboardData): { label: string; sub: string; full: string; plan: number; fact: number }[] {
  const pts = workdaysOf(d.period.monthIndex, d.period.year);
  const saved = d.month.days;
  const useSaved = !!saved && saved.length === pts.length;
  const gen = useSaved ? null : generateMonthDays(d);
  return pts.map((p, i) => {
    const [wd, sub] = p.label.split(" ");
    const plan = useSaved ? saved[i].plan : gen![i].plan;
    const fact = useSaved ? saved[i].fact : gen![i].fact;
    return { label: wd, sub, full: p.full, plan, fact };
  });
}

export function monthLabel(d: DashboardData): string {
  return `${MONTHS[d.period.monthIndex]} ${d.period.year}`;
}
export function nextMonthLabel(d: DashboardData): string {
  const mi = (d.period.monthIndex + 1) % 12;
  const y = d.period.year + (d.period.monthIndex === 11 ? 1 : 0);
  return `${MONTHS[mi]} ${y}`;
}
export function prevYearMonthLabel(d: DashboardData): string {
  return `${MONTHS[d.period.monthIndex]} ${d.period.year - 1}`;
}

/* ---------- персистентность ---------- */
const LS_KEY = "mkt-dashboard-v1";

export function loadData(): DashboardData {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DashboardData;
      if (parsed && parsed.period && parsed.month && parsed.month.segments?.length === 8) {
        // названия сегментов всегда берём из канонического справочника
        parsed.month.segments = parsed.month.segments.map((s) => ({ ...s, name: SEGMENT_NAMES[s.code] ?? s.name }));
        return parsed;
      }
    }
  } catch {
    /* ignore */
  }
  return structuredClone(DEFAULT_DATA);
}

export function saveData(d: DashboardData) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(d));
  } catch {
    /* ignore */
  }
}

export const sum = (arr: number[]) => arr.reduce((a, b) => a + b, 0);
