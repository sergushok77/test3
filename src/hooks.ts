import { useEffect, useRef, useState } from "react";

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

/** Плавный набор числа от 0 до target при каждом изменении target */
export function useCountUp(target: number, duration = 950, decimals = 0): number {
  const reduced = useReducedMotion();
  const [val, setVal] = useState(reduced ? target : 0);
  const fromRef = useRef(0);

  useEffect(() => {
    if (reduced) {
      setVal(target);
      fromRef.current = target;
      return;
    }
    const from = 0; // всегда стартуем с нуля — эффект «оживания» метрики на слайде
    fromRef.current = from;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const e = 1 - Math.pow(1 - p, 3);
      setVal(from + (target - from) * e);
      if (p < 1) raf = requestAnimationFrame(tick);
      else fromRef.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, reduced]);

  const factor = Math.pow(10, decimals);
  return Math.round(val * factor) / factor;
}

/** true через ~40 мс после монтирования — триггер CSS-переходов графиков */
export function useMounted(delay = 60): boolean {
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(reduced);
  useEffect(() => {
    if (reduced) {
      setMounted(true);
      return;
    }
    const t = setTimeout(() => setMounted(true), delay);
    return () => clearTimeout(t);
  }, [delay, reduced]);
  return mounted;
}
