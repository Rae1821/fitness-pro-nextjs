"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Play,
  Plus,
} from "lucide-react";
import { getType } from "@/components/log/workoutTypes";
import WorkoutItem, { workoutMeta } from "@/components/dashboard/WorkoutItem";
import {
  addDays,
  formatClock,
  relativeDay,
  sameDay,
  startOfDay,
  startOfWeek,
  toDateInput,
} from "@/utils/dates";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const Calendar = () => {
  const { data: session } = useSession();
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [selected, setSelected] = useState(() => startOfDay(new Date()));
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Fetch the visible grid (which can spill into the next/previous month)
  const gridStart = startOfWeek(month);
  const monthEnd = new Date(month.getFullYear(), month.getMonth() + 1, 0);
  const gridEnd = addDays(startOfWeek(monthEnd), 7);
  const gridKey = toDateInput(gridStart);

  useEffect(() => {
    if (!session?.user?.id) return;
    let cancelled = false;
    setLoading(true);
    const load = async () => {
      try {
        const res = await fetch(
          `/api/workout/calendar?startDate=${gridStart.toISOString()}&endDate=${gridEnd.toISOString()}`,
        );
        if (!res.ok) throw new Error(await res.text());
        const data = await res.json();
        if (!cancelled) {
          setWorkouts(data);
          setError(false);
        }
      } catch (e) {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
    // gridKey stands in for the grid's dates
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gridKey, session?.user?.id]);

  const byDay = useMemo(() => {
    const map = new Map();
    for (const w of workouts) {
      const k = toDateInput(w.date);
      map.set(k, [...(map.get(k) || []), w]);
    }
    return map;
  }, [workouts]);

  const days = [];
  for (let d = gridStart; d < gridEnd; d = addDays(d, 1)) days.push(d);

  const today = startOfDay(new Date());
  const selectedWorkouts = byDay.get(toDateInput(selected)) || [];
  const selectedIsPast = selected <= today;

  const changeMonth = (delta) => {
    const next = new Date(month.getFullYear(), month.getMonth() + delta, 1);
    setMonth(next);
    setSelected(
      next.getMonth() === today.getMonth() &&
        next.getFullYear() === today.getFullYear()
        ? today
        : next,
    );
  };

  const markDone = async (w) => {
    const res = await fetch(`/api/workout/${w._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "completed" }),
    });
    if (res.ok) {
      setWorkouts((prev) =>
        prev.map((x) => (x._id === w._id ? { ...x, status: "completed" } : x)),
      );
    }
  };

  const deleteWorkout = async (w) => {
    const res = await fetch(`/api/workout/${w._id}`, { method: "DELETE" });
    if (!res.ok) return false;
    setWorkouts((prev) => prev.filter((x) => x._id !== w._id));
    return true;
  };

  // Dates depend on the phone's time zone, so draw the grid after mount
  // rather than risk the server's idea of "today"
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) {
    return (
      <div
        className='mt-6 h-96 animate-pulse rounded-xl bg-muted'
        aria-label='Loading calendar'
      />
    );
  }

  const monthLabel = month.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
  const isThisMonth =
    month.getMonth() === today.getMonth() &&
    month.getFullYear() === today.getFullYear();
  const doneThisMonth = workouts.filter(
    (w) =>
      w.status !== "planned" &&
      new Date(w.date).getMonth() === month.getMonth(),
  ).length;

  return (
    <div className='space-y-6 pt-6'>
      <header className='flex items-center justify-between gap-3'>
        <div>
          <h1
            className='font-display text-3xl font-bold tracking-tight'
            aria-live='polite'
          >
            {monthLabel}
          </h1>
          <p className='text-sm text-muted-foreground'>
            {loading
              ? "Loading…"
              : `${doneThisMonth} workout${doneThisMonth === 1 ? "" : "s"} done`}
          </p>
        </div>
        <div className='flex items-center gap-1'>
          {!isThisMonth && (
            <button
              type='button'
              onClick={() =>
                changeMonth(
                  today.getMonth() -
                    month.getMonth() +
                    12 * (today.getFullYear() - month.getFullYear()),
                )
              }
              className='h-11 rounded-full px-3 text-sm font-semibold text-primary hover:bg-primary-soft'
            >
              Today
            </button>
          )}
          <button
            type='button'
            onClick={() => changeMonth(-1)}
            aria-label='Previous month'
            className='flex size-11 items-center justify-center rounded-full border bg-card hover:border-primary'
          >
            <ChevronLeft className='size-5' aria-hidden />
          </button>
          <button
            type='button'
            onClick={() => changeMonth(1)}
            aria-label='Next month'
            className='flex size-11 items-center justify-center rounded-full border bg-card hover:border-primary'
          >
            <ChevronRight className='size-5' aria-hidden />
          </button>
        </div>
      </header>

      {error && (
        <p className='rounded-lg bg-destructive/10 p-3 text-sm font-medium text-destructive'>
          Couldn&apos;t load this month. Check your connection and try again.
        </p>
      )}

      <div className='rounded-xl border bg-card p-3 shadow-sm'>
        <div
          className='grid grid-cols-7 pb-2 text-center text-[11px] font-semibold uppercase tracking-wider text-muted-foreground'
          aria-hidden
        >
          {WEEKDAYS.map((d) => (
            <span key={d}>{d.charAt(0)}</span>
          ))}
        </div>
        <ol className='grid grid-cols-7 gap-1'>
          {days.map((d) => {
            const list = byDay.get(toDateInput(d)) || [];
            const done = list.filter((w) => w.status !== "planned").length;
            const plan = list.length - done;
            const inMonth = d.getMonth() === month.getMonth();
            const isToday = sameDay(d, today);
            const isSelected = sameDay(d, selected);
            const desc = [done && `${done} done`, plan && `${plan} planned`]
              .filter(Boolean)
              .join(", ");
            return (
              <li key={d.getTime()}>
                <button
                  type='button'
                  onClick={() => setSelected(d)}
                  aria-pressed={isSelected}
                  aria-label={`${d.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}${isToday ? ", today" : ""}${desc ? `, ${desc}` : ""}`}
                  className={`tabular flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-lg font-display text-sm font-semibold transition-colors ${
                    isSelected
                      ? "bg-foreground text-background"
                      : done
                        ? "bg-primary-soft text-primary-soft-foreground hover:bg-primary/20"
                        : "hover:bg-muted"
                  } ${inMonth ? "" : "opacity-40"} ${isToday && !isSelected ? "ring-2 ring-primary" : ""}`}
                >
                  {d.getDate()}
                  <span className='flex h-1.5 gap-0.5' aria-hidden>
                    {done > 0 && (
                      <span
                        className={`size-1.5 rounded-full ${isSelected ? "bg-background" : "bg-primary"}`}
                      />
                    )}
                    {plan > 0 && (
                      <span className='size-1.5 rounded-full bg-planned' />
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <div
          className='mt-3 flex gap-4 border-t pt-3 text-xs text-muted-foreground'
          aria-hidden
        >
          <span className='flex items-center gap-1.5'>
            <span className='size-2 rounded-full bg-primary' /> Done
          </span>
          <span className='flex items-center gap-1.5'>
            <span className='size-2 rounded-full bg-planned' /> Planned
          </span>
        </div>
      </div>

      <section aria-labelledby='day-heading' className='space-y-3'>
        <h2 id='day-heading' className='font-display text-xl font-bold'>
          {relativeDay(selected)}
        </h2>

        {selectedWorkouts.length === 0 && !loading && (
          <p className='text-sm text-muted-foreground'>
            {selectedIsPast ? "No workout this day." : "Nothing planned yet."}
          </p>
        )}

        <ul className='space-y-2'>
          {selectedWorkouts.map((w) => {
            if (w.status !== "planned") {
              return (
                <WorkoutItem
                  key={w._id}
                  workout={w}
                  onDelete={deleteWorkout}
                  showDate={false}
                />
              );
            }
            const t = getType(w.tag);
            const Icon = t.icon;
            return (
              <li
                key={w._id}
                className='flex items-center gap-3 rounded-xl border border-planned/40 bg-planned-soft p-3'
              >
                <Icon className='size-5 shrink-0 text-planned' aria-hidden />
                <div className='min-w-0 flex-1'>
                  <p className='truncate font-semibold'>
                    {w.workoutName || t.label}
                  </p>
                  <p className='truncate text-sm text-muted-foreground'>
                    {[
                      w.scheduledTime && formatClock(w.scheduledTime),
                      workoutMeta(w),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                {selectedIsPast ? (
                  <>
                    <Link
                      href={`/edit-workout?id=${w._id}&start=1`}
                      className='flex h-11 items-center gap-1.5 rounded-md bg-foreground px-3 text-sm font-semibold text-background'
                    >
                      <Play className='size-4' aria-hidden /> Start
                    </Link>
                    <button
                      type='button'
                      onClick={() => markDone(w)}
                      aria-label={`Mark ${w.workoutName || t.label} done`}
                      className='flex size-11 items-center justify-center rounded-md border-2 border-success text-success hover:bg-success hover:text-background'
                    >
                      <Check className='size-5' strokeWidth={3} aria-hidden />
                    </button>
                  </>
                ) : (
                  <Link
                    href={`/edit-workout?id=${w._id}`}
                    className='flex h-11 items-center rounded-md bg-card px-4 text-sm font-semibold'
                  >
                    Edit
                  </Link>
                )}
              </li>
            );
          })}
        </ul>

        <div className='grid grid-cols-2 gap-3'>
          {selectedIsPast && (
            <Link
              href={`/create-workout?date=${toDateInput(selected)}`}
              className='flex h-12 items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground'
            >
              <Plus className='size-4' aria-hidden /> Log for this day
            </Link>
          )}
          <Link
            href={`/create-workout?status=planned&date=${toDateInput(selected)}`}
            className={`flex h-12 items-center justify-center gap-2 rounded-xl border bg-card text-sm font-semibold hover:border-primary ${selectedIsPast ? "" : "col-span-2"}`}
          >
            <CalendarPlus className='size-4 text-primary' aria-hidden /> Plan
            for this day
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Calendar;
