import { useEffect, useState } from "react";
import { getCountdown, type Countdown } from "../lib/date";

export function useCountdown(targetISO: string): Countdown {
  const [value, setValue] = useState<Countdown>(() => getCountdown(targetISO));

  useEffect(() => {
    const tick = () => setValue(getCountdown(targetISO));
    tick();
    const interval = window.setInterval(tick, 1000);
    const onVisible = () => {
      if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [targetISO]);

  return value;
}
