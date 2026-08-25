import React, { useCallback, useEffect, useMemo, useState } from "react";
import { DashboardData, loadData, saveData, monthLabel } from "./data";
import { analyze } from "./analytics";
import { EditorDrawer } from "./EditorDrawer";
import { PrintSheet } from "./PrintSheet";
import {
  SlideCover, SlidePlanFact, SlideSegments, SlideWeekdays, SlideLeadPrice,
  SlideSpend, SlideYearRequests, SlideNextMonth, SlideInsights, SLIDES_META,
} from "./slides";
import {
  IconMark, IconChevronL, IconChevronR, IconPdf, IconData, IconClose, IconKeys, IconFull,
} from "./icons";

const N = SLIDES_META.length;

export default function App() {
  const [data, setData] = useState<DashboardData>(() => loadData());
  const [idx, setIdx] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorFocus, setEditorFocus] = useState<string | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);

  const openEditor = useCallback((focus: string | null = null) => {
    setEditorFocus(focus);
    setEditorOpen(true);
  }, []);

  const a = useMemo(() => analyze(data), [data]);

  useEffect(() => saveData(data), [data]);

  const idxRef = React.useRef(idx);
  useEffect(() => { idxRef.current = idx; }, [idx]);

  const goTo = useCallback((i: number) => {
    setIdx((cur) => {
      const next = Math.max(0, Math.min(N - 1, i));
      setDir(next >= cur ? 1 : -1);
      return next;
    });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const typing = tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA";
      if (e.key === "Escape") {
        setEditorOpen(false); setHelpOpen(false);
        return;
      }
      if (typing) return;

      switch (e.key) {
        case "ArrowRight": case "ArrowDown": case "PageDown": case " ": case "Enter":
          e.preventDefault(); goTo(idxRef.current + 1); break;
        case "ArrowLeft": case "ArrowUp": case "PageUp":
          e.preventDefault(); goTo(idxRef.current - 1); break;
        case "Home": e.preventDefault(); goTo(0); break;
        case "End": e.preventDefault(); goTo(N - 1); break;
        case "e": case "E": case "у": case "У":
          setEditorFocus(null); setEditorOpen((v) => !v); setHelpOpen(false); break;
        case "h": case "H": case "р": case "Р": case "?":
          setHelpOpen((v) => !v); setEditorOpen(false); break;
        case "f": case "F": case "а": case "А":
          toggleFullscreen(); break;
        default: {
          const num = parseInt(e.key, 10);
          if (num >= 1 && num <= N) goTo(num - 1);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goTo]);

  const slides = useMemo(() => [
    <SlideCover d={data} a={a} />,
    <SlidePlanFact d={data} a={a} />,
    <SlideSegments d={data} a={a} />,
    <SlideWeekdays d={data} a={a} onEditDays={() => openEditor("ed-days")} />,
    <SlideLeadPrice d={data} a={a} />,
    <SlideSpend d={data} a={a} />,
    <SlideYearRequests d={data} a={a} />,
    <SlideNextMonth d={data} a={a} />,
    <SlideInsights d={data} a={a} />,
  ], [data, a, openEditor]);

  return (
    <>
      <div id="deck-app" className="h-full flex flex-col relative">
        <BackgroundScene />

        {/* ---------- шапка ---------- */}
        <header className="relative z-10 flex items-center gap-5 px-4 lg:px-7 h-[62px] border-b border-[var(--line)] bg-[rgba(255,255,255,0.78)] backdrop-blur-sm shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-[10px] border border-[var(--line2)] bg-[var(--panel)] flex items-center justify-center shrink-0">
              <IconMark size={20} />
            </span>
            <div className="leading-tight min-w-0 hidden sm:block">
              <div className="font-display font-bold text-[13px] tracking-wide">ОТДЕЛ МАРКЕТИНГА</div>
              <div className="font-mono text-[10px] text-[var(--dim)] tracking-[0.18em] uppercase">итоги · {monthLabel(data)}</div>
            </div>
          </div>

          <div className="flex-1 flex items-center gap-[5px] max-w-[430px] mx-auto" role="tablist" aria-label="Слайды">
            {SLIDES_META.map((s, i) => (
              <button
                key={s.short}
                className={`seg-btn ${i === idx ? "active" : i < idx ? "done" : ""}`}
                onClick={() => goTo(i)}
                title={`${String(i + 1).padStart(2, "0")} · ${s.nav}`}
                aria-label={s.nav}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-[12px] text-[var(--muted)] mr-1 hidden md:inline">
              <span className="text-[var(--amber2)]">{String(idx + 1).padStart(2, "0")}</span> / {String(N).padStart(2, "0")}
            </span>
            <button className="btn" onClick={() => openEditor(null)} title="Ввод данных (E)">
              <IconData size={15} /> <span className="hidden lg:inline">Данные</span>
            </button>
            <button className="btn btn-amber" onClick={() => window.print()} title="Экспорт в PDF (Ctrl+P)">
              <IconPdf size={15} /> <span className="hidden lg:inline">PDF</span>
            </button>
            <button className="btn !px-2.5" onClick={() => setHelpOpen(true)} title="Горячие клавиши (H)">
              <IconKeys size={15} />
            </button>
            <button className="btn !px-2.5 hidden sm:inline-flex" onClick={toggleFullscreen} title="Во весь экран (F)">
              <IconFull size={15} />
            </button>
          </div>
        </header>

        {/* ---------- сцена ---------- */}
        <div className="relative z-10 flex flex-1 min-h-0">
          <aside className="hidden lg:flex flex-col gap-1 w-[240px] xl:w-[262px] px-3 py-4 border-r border-[var(--line)] bg-[rgba(248,251,250,0.6)] shrink-0 overflow-y-auto">
            <div className="kicker px-3 pb-2">Разделы отчёта</div>
            {SLIDES_META.map((s, i) => (
              <button key={s.short} className={`nav-item ${i === idx ? "active" : ""}`} onClick={() => goTo(i)}>
                <span className={`font-mono text-[11px] ${i === idx ? "text-[var(--amber)]" : "text-[var(--dim)]"}`}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-[13px] font-medium">{s.nav}</span>
              </button>
            ))}
            <div className="mt-auto panel-inset p-3.5 mx-1">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--teal)] pulse-dot" />
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--muted)]">живые данные</span>
              </div>
              <p className="font-mono text-[10px] leading-relaxed text-[var(--dim)]">
                ввод статистики — клавиша <span className="kbd">E</span>, метрики и выводы пересчитываются сразу
              </p>
            </div>
          </aside>

          <main className="flex-1 min-w-0 relative">
            <div key={idx} className={`h-full absolute inset-0 px-4 md:px-8 xl:px-12 py-5 overflow-y-auto ${dir === 1 ? "slide-enter-r" : "slide-enter-l"}`}>
              {slides[idx]}
            </div>
          </main>
        </div>

        {/* ---------- низ ---------- */}
        <footer className="relative z-10 flex items-center justify-between gap-4 px-4 lg:px-7 h-[58px] border-t border-[var(--line)] bg-[rgba(255,255,255,0.78)] backdrop-blur-sm shrink-0">
          <button className="btn" onClick={() => goTo(idx - 1)} disabled={idx === 0} style={idx === 0 ? { opacity: 0.35, pointerEvents: "none" } : undefined}>
            <IconChevronL size={15} /> <span className="hidden md:inline">Назад</span>
          </button>
          <div className="flex items-center gap-3 font-mono text-[11px] text-[var(--dim)] overflow-x-auto whitespace-nowrap">
            <span className="hidden sm:inline"><span className="kbd">←</span> <span className="kbd">→</span> навигация</span>
            <span className="hidden md:inline"><span className="kbd">1–9</span> разделы</span>
            <span className="hidden sm:inline"><span className="kbd">E</span> данные</span>
            <span className="hidden lg:inline"><span className="kbd">F</span> экран</span>
            <span className="hidden md:inline"><span className="kbd">H</span> клавиши</span>
          </div>
          <button className="btn btn-amber" onClick={() => goTo(idx + 1)} disabled={idx === N - 1} style={idx === N - 1 ? { opacity: 0.35, pointerEvents: "none" } : undefined}>
            <span className="hidden md:inline">Далее</span> <IconChevronR size={15} />
          </button>
        </footer>

        <EditorDrawer open={editorOpen} onClose={() => setEditorOpen(false)} data={data} setData={setData} focus={editorFocus} />

        {/* ---------- справка по клавишам ---------- */}
        {helpOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/65 backdrop-blur-[3px]" onClick={() => setHelpOpen(false)}>
            <div className="panel p-7 w-[min(560px,92vw)] pop-in" style={{ animation: "pop-in 0.35s cubic-bezier(0.22,1,0.36,1) both" }} onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-display font-bold text-lg">Управление с клавиатуры</h3>
                <button className="btn !px-2.5" onClick={() => setHelpOpen(false)} aria-label="Закрыть"><IconClose size={14} /></button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
                {[
                  ["→ / ↓ / Space", "следующий слайд"],
                  ["← / ↑", "предыдущий слайд"],
                  ["1 … 9", "переход к разделу"],
                  ["Home / End", "в начало / в конец"],
                  ["E", "ввод статистических данных"],
                  ["H или ?", "эта справка"],
                  ["F", "полноэкранный режим"],
                  ["Ctrl + P", "экспорт презентации в PDF"],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between gap-4 border-b border-[var(--line)] pb-2">
                    <span className="kbd whitespace-nowrap">{k}</span>
                    <span className="text-[12.5px] text-[var(--muted)] text-right">{v}</span>
                  </div>
                ))}
              </div>
              <p className="font-mono text-[10.5px] text-[var(--dim)] mt-5 leading-relaxed">
                В окне «PDF» выберите «Сохранить как PDF» — каждый раздел станет отдельным слайдом альбома A4.
              </p>
            </div>
          </div>
        )}
      </div>

      <PrintSheet d={data} a={a} />
    </>
  );
}

function toggleFullscreen() {
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => undefined);
  } else {
    document.documentElement.requestFullscreen().catch(() => undefined);
  }
}

function BackgroundScene() {
  return (
    <div className="bg-scene" aria-hidden>
      <div className="bg-grid" />
      <div className="bg-glow bg-glow-a" />
      <div className="bg-glow bg-glow-b" />
      <div className="bg-noise" />
      <div className="bg-pulse-line" />
    </div>
  );
}
