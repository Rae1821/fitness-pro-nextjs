"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { CalendarPlus, Check, Flame, Play, Plus, Repeat2 } from "lucide-react";
import { useWorkoutHistory } from "@/components/log/useWorkoutHistory";
import { getType } from "@/components/log/workoutTypes";
import WeekSummary from "@/components/dashboard/WeekSummary";
import Progress from "@/components/dashboard/Progress";
import WorkoutItem, { workoutMeta } from "@/components/dashboard/WorkoutItem";
import { formatClock, relativeDay, sameDay, startOfWeek } from "@/utils/dates";
import { completedOnly, weekStreak } from "@/utils/progress";

const PAGE = 10;

const greetingFor = (hour) =>
  hour < 5
    ? "Up late"
    : hour < 12
      ? "Good morning"
      : hour < 18
        ? "Good afternoon"
        : "Good evening";

const DashboardView = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session } = useSession();
  const { workouts, setWorkouts, loading, error, reload } = useWorkoutHistory();
  const [shown, setShown] = useState(PAGE);
  const [toast, setToast] = useState("");
  const [now, setNow] = useState(null);

  // Time-based text is set after mount so server and phone agree
  useEffect(() => setNow(new Date()), []);

  const completed = useMemo(
    () =>
      completedOnly(workouts).sort(
        (a, b) => new Date(b.date) - new Date(a.date),
      ),
    [workouts],
  );
  const planned = useMemo(
    () => workouts.filter((w) => w.status === "planned"),
    [workouts],
  );
  const today = now || new Date();
  const todaysPlan = planned
    .filter((w) => sameDay(w.date, today))
    .sort((a, b) =>
      (a.scheduledTime || "").localeCompare(b.scheduledTime || ""),
    );
  const streak = weekStreak(workouts, today);
  const thisWeek = completed.filter(
    (w) => new Date(w.date) >= startOfWeek(today),
  ).length;
  const lastWorkout = completed[0];

  // "Saved" message after coming back from the log screen
  const saved = searchParams.get("saved");
  useEffect(() => {
    if (!saved || loading) return;
    const messages = {
      completed: `Workout saved. That's ${thisWeek} this week${streak > 1 ? ` and a ${streak}-week streak` : ""}.`,
      planned: "Added to your plan.",
      updated: "Changes saved.",
    };
    setToast(messages[saved] || "Saved.");
    router.replace("/dashboard", { scroll: false });
  }, [saved, loading, thisWeek, streak, router]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 5000);
    return () => clearTimeout(t);
  }, [toast]);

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
      setToast(`Nice work. ${w.workoutName || getType(w.tag).label} is done.`);
    } else {
      setToast("Couldn't mark that done. Try again.");
    }
  };

  const deleteWorkout = async (w) => {
    const res = await fetch(`/api/workout/${w._id}`, { method: "DELETE" });
    if (!res.ok) {
      setToast("Couldn't delete that workout. Try again.");
      return false;
    }
    setWorkouts((prev) => prev.filter((x) => x._id !== w._id));
    setToast("Workout deleted.");
    return true;
  };

  const firstName = session?.user?.name?.split(" ")[0];

  // Group recent workouts under day headings
  const groups = [];
  for (const w of completed.slice(0, shown)) {
    const label = relativeDay(w.date, today);
    const g = groups[groups.length - 1];
    if (g && g.label === label) g.items.push(w);
    else groups.push({ label, items: [w] });
  }

  return (
    <div className='space-y-8 pt-6'>
      <header>
        <p className='text-sm font-semibold text-muted-foreground'>
          {now
            ? now.toLocaleDateString(undefined, {
                weekday: "long",
                month: "long",
                day: "numeric",
              })
            : " "}
        </p>
        <h1 className='mt-1 font-display text-3xl font-bold tracking-tight'>
          {now ? greetingFor(now.getHours()) : "Hello"}
          {firstName ? `, ${firstName}` : ""}
        </h1>
      </header>

      {/* This week */}
      <section
        aria-labelledby='week-heading'
        className='rounded-xl border bg-card p-4 shadow-sm'
      >
        <div className='mb-4 flex items-center justify-between gap-3'>
          <div>
            <h2 id='week-heading' className='font-display text-lg font-bold'>
              This week
            </h2>
            <p className='text-sm text-muted-foreground'>
              {loading
                ? "Loading…"
                : thisWeek === 0
                  ? "Nothing yet. Today's a good day."
                  : `${thisWeek} workout${thisWeek === 1 ? "" : "s"} done`}
            </p>
          </div>
          {streak > 0 && (
            <p className='flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-primary-soft px-3 py-1.5 text-sm font-bold text-primary-soft-foreground'>
              <Flame className='size-4' aria-hidden />
              {streak}-week streak
            </p>
          )}
        </div>
        <WeekSummary completed={completed} planned={planned} now={today} />
      </section>

      {/* Start */}
      <section aria-label='Start a workout' className='space-y-3'>
        <Link
          href='/create-workout'
          className='flex h-16 items-center justify-center gap-2 rounded-xl bg-primary font-display text-lg font-bold text-primary-foreground shadow-lg shadow-primary/25 transition-transform active:scale-[0.98]'
        >
          <Plus className='size-6' strokeWidth={2.5} aria-hidden /> Log a
          workout
        </Link>
        <div className='grid grid-cols-2 gap-3'>
          {lastWorkout ? (
            <Link
              href={`/create-workout?repeat=${lastWorkout._id}`}
              className='flex min-h-12 items-center gap-2 rounded-xl border bg-card px-3 py-2 text-sm font-semibold hover:border-primary'
            >
              <Repeat2 className='size-4 shrink-0 text-primary' aria-hidden />
              <span className='min-w-0'>
                <span className='block'>Repeat last</span>
                <span className='block truncate text-xs font-normal text-muted-foreground'>
                  {lastWorkout.workoutName || getType(lastWorkout.tag).label}
                </span>
              </span>
            </Link>
          ) : (
            <span />
          )}
          <Link
            href='/create-workout?status=planned'
            className='flex min-h-12 items-center gap-2 rounded-xl border bg-card px-3 py-2 text-sm font-semibold hover:border-primary'
          >
            <CalendarPlus
              className='size-4 shrink-0 text-primary'
              aria-hidden
            />
            Plan one
          </Link>
        </div>
      </section>

      {/* Today's plan */}
      {todaysPlan.length > 0 && (
        <section aria-labelledby='plan-heading'>
          <h2 id='plan-heading' className='mb-3 font-display text-xl font-bold'>
            Planned for today
          </h2>
          <ul className='space-y-2'>
            {todaysPlan.map((w) => {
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
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Progress */}
      {completed.length > 0 && (
        <section aria-labelledby='progress-heading'>
          <h2
            id='progress-heading'
            className='mb-3 font-display text-xl font-bold'
          >
            Progress
          </h2>
          <Progress workouts={workouts} now={today} />
        </section>
      )}

      {/* History */}
      <section aria-labelledby='history-heading'>
        <h2
          id='history-heading'
          className='mb-3 font-display text-xl font-bold'
        >
          History
        </h2>
        {loading ? (
          <ul className='space-y-2' aria-label='Loading workouts'>
            {[0, 1, 2].map((i) => (
              <li
                key={i}
                className='h-[68px] animate-pulse rounded-xl bg-muted'
              />
            ))}
          </ul>
        ) : error ? (
          <div className='rounded-xl border p-6 text-center'>
            <p className='font-semibold'>Couldn&apos;t load your workouts.</p>
            <p className='mt-1 text-sm text-muted-foreground'>
              Check your connection, then try again.
            </p>
            <button
              type='button'
              onClick={reload}
              className='mt-4 h-11 rounded-md bg-secondary px-5 text-sm font-semibold'
            >
              Try again
            </button>
          </div>
        ) : completed.length === 0 ? (
          <div className='rounded-xl border-2 border-dashed p-8 text-center'>
            <p className='font-display text-lg font-bold'>
              Your first workout goes here
            </p>
            <p className='mx-auto mt-1 max-w-xs text-sm text-muted-foreground'>
              Log one and you&apos;ll see your week fill in, your streak start,
              and your history build up.
            </p>
          </div>
        ) : (
          <div className='space-y-5'>
            {groups.map((g) => (
              <div key={g.label}>
                <h3 className='mb-2 text-sm font-semibold text-muted-foreground'>
                  {g.label}
                </h3>
                <ul className='space-y-2'>
                  {g.items.map((w) => (
                    <WorkoutItem
                      key={w._id}
                      workout={w}
                      onDelete={deleteWorkout}
                      showDate={false}
                    />
                  ))}
                </ul>
              </div>
            ))}
            {completed.length > shown && (
              <button
                type='button'
                onClick={() => setShown((n) => n + PAGE)}
                className='h-12 w-full rounded-xl border bg-card text-sm font-semibold hover:border-primary'
              >
                Show more ({completed.length - shown} older)
              </button>
            )}
          </div>
        )}
      </section>

      {/* Toast */}
      <div
        role='status'
        aria-live='polite'
        className='pointer-events-none fixed inset-x-0 bottom-[calc(6.5rem+env(safe-area-inset-bottom))] z-40 flex justify-center px-4 md:bottom-8'
      >
        {toast && (
          <p className='flex max-w-sm animate-slide-up items-center gap-2 rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-background shadow-xl'>
            <Check className='size-4 shrink-0' strokeWidth={3} aria-hidden />
            {toast}
          </p>
        )}
      </div>
    </div>
  );
};

export default DashboardView;
