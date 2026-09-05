import { useEffect, useState } from "react";

const TEHRAN_OFFSET_MS = 3.5 * 60 * 60 * 1000;

/** Milliseconds until end of the coming Friday (Tehran time). On Friday, until end of today. */
function msUntilFridayEnd(now: Date) {
  const tehran = new Date(now.getTime() + TEHRAN_OFFSET_MS);
  const day = tehran.getUTCDay(); // 5 = Friday
  const daysAhead = (5 - day + 7) % 7;
  const target = Date.UTC(
    tehran.getUTCFullYear(),
    tehran.getUTCMonth(),
    tehran.getUTCDate() + daysAhead,
    23,
    59,
    59,
    999,
  );
  return target - tehran.getTime();
}

const two = (n: number) => String(n).padStart(2, "0");

export function FlashCountdown() {
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    setLeft(msUntilFridayEnd(new Date()));
    const id = setInterval(() => setLeft(msUntilFridayEnd(new Date())), 1000);
    return () => clearInterval(id);
  }, []);

  if (left === null) {
    return <span className="flex h-[26px] w-32 shrink-0 rounded-full bg-card/60" aria-hidden />;
  }


  const total = Math.max(0, Math.floor(left / 1000));
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const isFriday = days === 0;

  return (
    <span
      className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
        isFriday ? "bg-emerald-soft text-emerald" : "bg-card/90 text-orange"
      }`}
    >
      <span>{isFriday ? "شروع جمعه بازار" : "تا جمعه بازار"}</span>
      <span dir="ltr" className="num tabular-nums">
        {days > 0 && `${days}:`}
        {two(hours)}:{two(minutes)}:{two(seconds)}
      </span>
    </span>
  );
}
