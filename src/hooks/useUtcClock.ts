import { useEffect, useState } from "react";

function format(date: Date): string {
  return `${date.toISOString().slice(11, 19)} UTC`;
}

export function useUtcClock(): string {
  const [label, setLabel] = useState(() => format(new Date()));

  useEffect(() => {
    const id = window.setInterval(() => setLabel(format(new Date())), 1000);
    return () => window.clearInterval(id);
  }, []);

  return label;
}
