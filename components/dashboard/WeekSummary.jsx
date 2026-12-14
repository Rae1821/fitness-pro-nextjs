import { Check } from "lucide-react";
import { addDays, sameDay, startOfWeek } from "@/utils/dates";

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// Mon–Sun strip: filled days had a workout, a ring marks today,
// a dot marks a planned workout still to come.
const WeekSummary = ({ completed, planned, now = new Date() }) => {
  const monday = startOfWeek(now);
  const days = DAY_NAMES.map((name, i) => {
    const date = addDays(monday, i);
    return {
      name,
      date,
      done: completed.some((w) => sameDay(w.date, date)),
      plan: planned.some((w) => sameDay(w.date, date)),
      isToday: sameDay(date, now),
    };
  });

  return (
    <ol className='grid grid-cols-7 gap-1.5' aria-label='This week'>
      {days.map((d) => (
        <li key={d.name} className='flex flex-col items-center gap-1.5'>
          <span
            className={`text-[11px] font-semibold uppercase tracking-wider ${d.isToday ? "text-primary" : "text-muted-foreground"}`}
            aria-hidden
          >
            {d.name.charAt(0)}
          </span>
          <span
            className={`tabular relative flex aspect-square w-full max-w-11 items-center justify-center rounded-full font-display text-sm font-bold ${
              d.done
                ? "bg-primary text-primary-foreground"
                : d.isToday
                  ? "ring-2 ring-primary ring-offset-2 ring-offset-card"
                  : "bg-muted text-muted-foreground"
            }`}
          >
            {d.done ? (
              <Check className='size-4' strokeWidth={3} aria-hidden />
            ) : (
              d.date.getDate()
            )}
            {d.plan && !d.done && (
              <span
                className='absolute -bottom-1 size-1.5 rounded-full bg-planned'
                aria-hidden
              />
            )}
            <span className='sr-only'>
              {`${d.date.toLocaleDateString(undefined, { weekday: "long" })}${d.isToday ? " (today)" : ""}: ${
                d.done
                  ? "worked out"
                  : d.plan
                    ? "workout planned"
                    : "no workout"
              }`}
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
};

export default WeekSummary;
