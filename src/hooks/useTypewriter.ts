import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

export function useTypewriter(text: string): { shown: string; done: boolean } {
  const reduce = usePrefersReducedMotion();
  const [count, setCount] = useState(reduce ? text.length : 0);

  useEffect(() => {
    setCount(reduce ? text.length : 0);
  }, [reduce, text]);

  useEffect(() => {
    if (reduce || count >= text.length) return;
    const delay = text[count] === "\n" ? 150 : 16;
    const id = window.setTimeout(() => setCount((current) => current + 1), delay);
    return () => window.clearTimeout(id);
  }, [count, reduce, text]);

  return { shown: text.slice(0, count), done: count >= text.length };
}
