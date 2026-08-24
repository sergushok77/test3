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
export const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
export const WEEKDAYS_FULL = ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота", "Воскресенье"];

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
