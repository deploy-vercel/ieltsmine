"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Countdown based on a wall-clock deadline, so it stays accurate when the tab is throttled.
 * `onExpire` fires once when time runs out.
 */
export function useCountdown(initialSeconds: number, active: boolean, onExpire: () => void): number {
  const deadline = useRef<number | null>(null);
  const [remaining, setRemaining] = useState(initialSeconds);
  const expire = useRef(onExpire);

  useEffect(() => {
    expire.current = onExpire;
  });

  useEffect(() => {
    if (!active) return;
    deadline.current ??= Date.now() + initialSeconds * 1000;
    let fired = false;

    const tick = () => {
      const left = Math.max(0, Math.ceil(((deadline.current as number) - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0 && !fired) {
        fired = true;
        expire.current();
      }
    };
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [active, initialSeconds]);

  return remaining;
}
