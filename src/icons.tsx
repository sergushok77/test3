import React from "react";

type P = { size?: number; className?: string; strokeWidth?: number };

const base = (p: P) => ({
  width: p.size ?? 18,
  height: p.size ?? 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: p.strokeWidth ?? 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className: p.className,
});

/* Логотип: три столбца + импульс */
export const IconMark = (p: P) => (
  <svg {...base(p)} strokeWidth={p.strokeWidth ?? 2}>
    <path d="M4 20V12" stroke="#3ad6b6" />
    <path d="M9 20V7" stroke="#ffb020" />
    <path d="M14 20V10" stroke="#64889a" />
    <path d="M17.5 13l2-3 2 2 1.8-3.5" stroke="#ff6d55" />
    <path d="M3 20h18" opacity=".5" />
  </svg>
);

export const IconChevronL = (p: P) => (
  <svg {...base(p)}><path d="M14.5 5.5 8 12l6.5 6.5" /></svg>
);
export const IconChevronR = (p: P) => (
  <svg {...base(p)}><path d="M9.5 5.5 16 12l-6.5 6.5" /></svg>
);

export const IconArrowUp = (p: P) => (
  <svg {...base(p)} strokeWidth={2.2}><path d="M12 19V6" /><path d="m6 11 6-6 6 6" /></svg>
);
export const IconArrowDown = (p: P) => (
  <svg {...base(p)} strokeWidth={2.2}><path d="M12 5v13" /><path d="m6 13 6 6 6-6" /></svg>
);

/* Документ со стрелкой — экспорт PDF */
export const IconPdf = (p: P) => (
  <svg {...base(p)}>
    <path d="M6 3.5h8l4 4V20a.9.9 0 0 1-1 .9H6a.9.9 0 0 1-1-.9V4.4a.9.9 0 0 1 1-.9Z" />
    <path d="M14 3.5V8h4.2" />
    <path d="M12 11v6" /><path d="m9.4 14.4 2.6 2.6 2.6-2.6" />
  </svg>
);

/* Таблица с карандашом — данные */
export const IconData = (p: P) => (
  <svg {...base(p)}>
    <rect x="3.5" y="4.5" width="17" height="15" rx="1.6" />
    <path d="M3.5 9.5h17" /><path d="M9.5 9.5V19.5" />
    <path d="m13.5 16.5 4-4 1.6 1.6-4 4-1.9.3Z" fill="currentColor" stroke="none" opacity=".9" />
  </svg>
);

export const IconClose = (p: P) => (
  <svg {...base(p)}><path d="m6 6 12 12M18 6 6 18" /></svg>
);

export const IconReset = (p: P) => (
  <svg {...base(p)}>
    <path d="M4.5 12a7.5 7.5 0 1 1 2.2 5.3" />
    <path d="M4.5 17.5V12h5.5" />
  </svg>
);

export const IconKeys = (p: P) => (
  <svg {...base(p)}>
    <rect x="2.5" y="6.5" width="19" height="11" rx="1.8" />
    <path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M6 13.5h.01M16.5 13.5h.01M9 13.5h6" />
  </svg>
);

export const IconFull = (p: P) => (
  <svg {...base(p)}>
    <path d="M8 3.5H4.5A1 1 0 0 0 3.5 4.5V8M16 3.5h3.5a1 1 0 0 1 1 1V8M8 20.5H4.5a1 1 0 0 1-1-1V16M16 20.5h3.5a1 1 0 0 0 1-1V16" />
  </svg>
);

export const IconTarget = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1" fill="currentColor" />
  </svg>
);

export const IconSpark = (p: P) => (
  <svg {...base(p)}><path d="M12 3v3.5M12 17.5V21M3 12h3.5M17.5 12H21M6 6l2.3 2.3M15.7 15.7 18 18M18 6l-2.3 2.3M8.3 15.7 6 18" /></svg>
);

export const IconCalendar = (p: P) => (
  <svg {...base(p)}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="1.8" />
    <path d="M3.5 9.5h17M8 3v3.5M16 3v3.5" />
    <path d="M7.5 13.5h3M7.5 16.5h6" />
  </svg>
);

export const IconRuble = (p: P) => (
  <svg {...base(p)} strokeWidth={2}>
    <path d="M9 20V4.5h4.5a4 4 0 0 1 0 8H7.5" /><path d="M7.5 16h6" />
  </svg>
);

export const IconEdit = (p: P) => (
  <svg {...base(p)}>
    <path d="m14.2 5.3 4.5 4.5L8.3 20.2l-5 1 1-5Z" />
    <path d="m12.3 7.2 4.5 4.5" />
    <path d="M19 20.5h1.5" opacity=".6" />
  </svg>
);
