"use client";

import { useEffect, useState } from "react";
import { Timer, X } from "lucide-react";

const fmt = (ms) => {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

const spoken = (seconds) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return [m && `${m} minute${m === 1 ? "" : "s"}`, s && `${s} seconds`]
    .filter(Boolean)
    .join(" ");
};

// Floating rest countdown that starts when you tick off a set.
// Screen readers hear when it starts and when it ends, not every second.
const RestTimer = ({ rest, onAdjust, onClose }) => {
  const [now, setNow] = useState(() => Date.now());
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!rest) return;
    setFinished(false);
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [rest]);

  const remaining = rest ? rest.endsAt - now : 0;

  useEffect(() => {
    if (!rest || finished || remaining > 0) return;
    setFinished(true);
    navigator.vibrate?.([200, 100, 200]);
    const t = setTimeout(onClose, 4000);
    return () => clearTimeout(t);
  }, [rest, finished, remaining, onClose]);

  const progress = rest
    ? Math.min(1, Math.max(0, 1 - remaining / (rest.total * 1000)))
    : 0;

  // The live region stays mounted so screen readers notice its changes
  return (
    <>
      <div aria-live='polite' className='sr-only'>
        {!rest
          ? ""
          : finished
            ? "Rest over. Next set."
            : `Rest timer started, ${spoken(rest.total)}.`}
      </div>
      {rest && (
        <div className='pointer-events-none fixed inset-x-0 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-30 flex justify-center px-4'>
          <div
            className={`pointer-events-auto relative flex w-full max-w-sm animate-slide-up items-center gap-2 overflow-hidden rounded-full border p-1.5 pl-4 shadow-xl ${
              finished
                ? "border-success bg-success text-background"
                : "bg-popover text-popover-foreground"
            }`}
          >
            {!finished && (
              <span
                aria-hidden
                className='absolute inset-y-0 left-0 bg-primary/10 transition-[width] duration-300 ease-linear'
                style={{ width: `${progress * 100}%` }}
              />
            )}
            <Timer className='relative size-5 shrink-0' aria-hidden />
            <span className='tabular relative flex-1 font-display text-lg font-bold'>
              {finished ? (
                "Rest over. Go!"
              ) : (
                <>
                  <span className='sr-only'>Rest </span>
                  {fmt(remaining)}
                </>
              )}
            </span>
            {!finished && (
              <>
                <button
                  type='button'
                  onClick={() => onAdjust(-15)}
                  className='relative h-10 rounded-full px-3 text-sm font-semibold hover:bg-muted'
                  aria-label='15 seconds less rest'
                >
                  −15
                </button>
                <button
                  type='button'
                  onClick={() => onAdjust(15)}
                  className='relative h-10 rounded-full px-3 text-sm font-semibold hover:bg-muted'
                  aria-label='15 seconds more rest'
                >
                  +15
                </button>
              </>
            )}
            <button
              type='button'
              onClick={onClose}
              className='relative flex size-10 items-center justify-center rounded-full hover:bg-muted/50'
              aria-label={finished ? "Dismiss" : "Skip rest"}
            >
              <X className='size-5' aria-hidden />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default RestTimer;
