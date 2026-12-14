"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { History, Plus, Timer, X } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useWorkoutHistory } from "@/components/log/useWorkoutHistory";
import ExerciseCard, { inputClass } from "@/components/log/ExerciseCard";
import RestTimer from "@/components/log/RestTimer";
import { WORKOUT_TYPES, getType } from "@/components/log/workoutTypes";
import {
  bestWeightByExercise,
  fromExerciseObj,
  lastSetsByExercise,
  toExerciseObj,
} from "@/utils/sets";
import {
  addDays,
  fromDateInput,
  relativeDay,
  toDateInput,
} from "@/utils/dates";

const DRAFT_KEY = "fp:log-draft";
const REST_KEY = "fp:rest-seconds";
const DRAFT_MAX_AGE = 12 * 60 * 60 * 1000;

const emptySet = () => ({ weight: "", reps: "", done: false });
const emptyExercise = () => ({ exercise: "", sets: [emptySet()] });

const emptyFields = {
  workoutName: "",
  workoutFocus: "",
  instructor: "",
  time: "",
  duration: "",
  distance: "",
  intervals: "",
  speedHigh: "",
  speedLow: "",
  incline: "",
};

const numberOrBlank = (v) => (v ? String(v) : "");

// Copy a saved workout into form state (everything except date/status)
const fieldsFromWorkout = (w) => ({
  workoutName: w.workoutName || "",
  workoutFocus: w.workoutFocus || "",
  instructor: w.instructor || "",
  time: w.time || "",
  duration: numberOrBlank(w.duration),
  distance: numberOrBlank(w.distance),
  intervals: numberOrBlank(w.intervals),
  speedHigh: numberOrBlank(w.speedHigh),
  speedLow: numberOrBlank(w.speedLow),
  incline: numberOrBlank(w.incline),
});

const exercisesFromWorkout = (w) => {
  const ex = fromExerciseObj(w.exerciseObj).map((e) => ({
    ...e,
    sets: e.sets.map((s) => ({ ...s, done: false })),
  }));
  return ex.length ? ex : [emptyExercise()];
};

const readStorage = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const writeStorage = (key, value) => {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Private mode or storage full: the app still works, just without drafts
  }
};

const hasContent = (d) =>
  d.exercises?.some((e) => e.exercise.trim()) ||
  Object.values(d.fields || {}).some((v) => String(v).trim());

const LogWorkout = ({ workoutId }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isEdit = Boolean(workoutId);
  const repeatId = searchParams.get("repeat");
  const startingPlanned = searchParams.get("start") === "1";
  // Drafts are only for a plain "Log a workout", not edits or links with
  // a preset date/type, so a draft never overrides what you just tapped
  const useDraft = !isEdit && searchParams.toString() === "";

  const { workouts: history } = useWorkoutHistory();

  const [tag, setTag] = useState("strength");
  const [status, setStatus] = useState(
    searchParams.get("status") === "planned" ? "planned" : "completed",
  );
  const [date, setDate] = useState(
    () => searchParams.get("date") || toDateInput(new Date()),
  );
  const [scheduledTime, setScheduledTime] = useState("");
  const [fields, setFields] = useState(emptyFields);
  const [exercises, setExercises] = useState([emptyExercise()]);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(!isEdit);
  const [repeatOpen, setRepeatOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [rest, setRest] = useState(null);
  const [now, setNow] = useState(() => Date.now());
  const draftReady = useRef(false);
  const repeatedFrom = useRef(null);

  const type = getType(tag);

  // Restore an unsaved workout (the phone locked, the tab reloaded...)
  useEffect(() => {
    if (!useDraft) return;
    try {
      const draft = JSON.parse(readStorage(DRAFT_KEY) || "null");
      if (
        draft &&
        Date.now() - draft.savedAt < DRAFT_MAX_AGE &&
        hasContent(draft)
      ) {
        setTag(draft.tag);
        setStatus(draft.status);
        setDate(draft.date);
        setScheduledTime(draft.scheduledTime || "");
        setFields({ ...emptyFields, ...draft.fields });
        setExercises(
          draft.exercises?.length ? draft.exercises : [emptyExercise()],
        );
        setStartedAt(draft.startedAt || Date.now());
        setNotice("We kept the workout you hadn't saved yet.");
      }
    } catch {
      writeStorage(DRAFT_KEY, null);
    }
    draftReady.current = true;
  }, [useDraft]);

  // Save the draft as you go
  useEffect(() => {
    if (!useDraft || !draftReady.current) return;
    const draft = {
      tag,
      status,
      date,
      scheduledTime,
      fields,
      exercises,
      startedAt,
    };
    if (hasContent(draft)) {
      writeStorage(
        DRAFT_KEY,
        JSON.stringify({ ...draft, savedAt: Date.now() }),
      );
    }
  }, [
    useDraft,
    tag,
    status,
    date,
    scheduledTime,
    fields,
    exercises,
    startedAt,
  ]);

  // Load the workout when editing
  useEffect(() => {
    if (!workoutId) return;
    const load = async () => {
      try {
        const res = await fetch(`/api/workout/${workoutId}`);
        if (!res.ok) throw new Error(await res.text());
        const w = await res.json();
        setTag((w.tag || "strength").toLowerCase());
        setFields(fieldsFromWorkout(w));
        setExercises(exercisesFromWorkout(w));
        setScheduledTime(w.scheduledTime || "");
        if (startingPlanned) {
          // Starting a planned workout: it's happening now
          setStatus("completed");
          setDate(toDateInput(new Date()));
        } else {
          setStatus(w.status || "completed");
          setDate(toDateInput(w.date));
        }
      } catch (e) {
        setError("Couldn't load this workout. Go back and try again.");
      } finally {
        setLoaded(true);
      }
    };
    load();
  }, [workoutId, startingPlanned]);

  const lastSets = useMemo(() => lastSetsByExercise(history), [history]);
  const bestWeights = useMemo(
    () => bestWeightByExercise(history.filter((w) => w._id !== workoutId)),
    [history, workoutId],
  );
  const exerciseNames = useMemo(
    () => [...lastSets.values()].map((v) => v.name).sort(),
    [lastSets],
  );

  const pastWorkouts = useMemo(
    () =>
      [...history]
        .filter((w) => w.status !== "planned" && w._id !== workoutId)
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 30),
    [history, workoutId],
  );

  // Exercises you did most recently, for one-tap picking
  const recentNames = useMemo(() => {
    const seen = new Set();
    const names = [];
    for (const w of pastWorkouts) {
      for (const ex of w.exerciseObj || []) {
        const n = (ex.exercise || "").trim();
        if (n && !seen.has(n.toLowerCase())) {
          seen.add(n.toLowerCase());
          names.push(n);
        }
      }
    }
    return names;
  }, [pastWorkouts]);

  const repeatWorkout = useCallback((w) => {
    setTag((w.tag || "strength").toLowerCase());
    setFields({ ...fieldsFromWorkout(w), duration: "" });
    setExercises(exercisesFromWorkout(w));
    setRepeatOpen(false);
    setNotice(
      `Filled in from ${w.workoutName || getType(w.tag).label}, ${relativeDay(w.date)}. Change anything before saving.`,
    );
  }, []);

  // ?repeat=<id> from the dashboard's "Repeat" button
  useEffect(() => {
    if (!repeatId || repeatedFrom.current === repeatId) return;
    const w = history.find((h) => h._id === repeatId);
    if (w) {
      repeatedFrom.current = repeatId;
      repeatWorkout(w);
    }
  }, [repeatId, history, repeatWorkout]);

  // Tick once every 30s for the "minutes since you started" shortcut
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);
  const elapsedMin = Math.round((now - startedAt) / 60000);

  const setField = (name, value) =>
    setFields((prev) => ({ ...prev, [name]: value }));

  const updateExercise = (index, next) =>
    setExercises((prev) => prev.map((ex, i) => (i === index ? next : ex)));

  const removeExercise = (index) =>
    setExercises((prev) =>
      prev.length === 1
        ? [emptyExercise()]
        : prev.filter((_, i) => i !== index),
    );

  const addExercise = () => {
    setExercises((prev) => [...prev, emptyExercise()]);
    // Put the cursor in the new exercise's name
    requestAnimationFrame(() =>
      document.getElementById(`ex${exercises.length}-name`)?.focus(),
    );
  };

  const startRest = () => {
    navigator.vibrate?.(15);
    if (status !== "completed") return;
    const seconds = Number(readStorage(REST_KEY)) || 90;
    setRest({ endsAt: Date.now() + seconds * 1000, total: seconds });
  };

  const adjustRest = (delta) =>
    setRest((r) => {
      if (!r) return r;
      const total = Math.max(15, r.total + delta);
      writeStorage(REST_KEY, String(total));
      return { endsAt: r.endsAt + (total - r.total) * 1000, total };
    });

  const closeRest = useCallback(() => setRest(null), []);

  const startOver = () => {
    writeStorage(DRAFT_KEY, null);
    setTag("strength");
    setStatus("completed");
    setDate(toDateInput(new Date()));
    setScheduledTime("");
    setFields(emptyFields);
    setExercises([emptyExercise()]);
    setStartedAt(Date.now());
    setNotice("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!date) {
      setError("Pick a date for this workout.");
      return;
    }

    const num = (v) => (v === "" ? 0 : Number(v) || 0);
    const body = {
      date: fromDateInput(date),
      status,
      scheduledTime: status === "planned" ? scheduledTime : "",
      tag,
      workoutName: fields.workoutName.trim(),
      workoutFocus: fields.workoutFocus.trim(),
      instructor: fields.instructor.trim(),
      time: fields.time.trim(),
      duration: num(fields.duration),
      distance: num(fields.distance),
      intervals: num(fields.intervals),
      speedHigh: num(fields.speedHigh),
      speedLow: num(fields.speedLow),
      incline: num(fields.incline),
      exerciseObj: type.exercises ? toExerciseObj(exercises) : [],
    };

    setSubmitting(true);
    try {
      const res = await fetch(
        isEdit ? `/api/workout/${workoutId}` : "/api/workout/new",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        },
      );
      if (!res.ok) throw new Error(await res.text());
      if (useDraft) writeStorage(DRAFT_KEY, null);
      const saved = isEdit && !startingPlanned ? "updated" : status;
      router.push(`/dashboard?saved=${saved}`);
      router.refresh();
    } catch (err) {
      setError(
        "Couldn't save. Check your connection and try again. Nothing you typed is lost.",
      );
      setSubmitting(false);
    }
  };

  if (!loaded) {
    return (
      <p className='py-16 text-center text-muted-foreground'>
        Loading workout…
      </p>
    );
  }

  const title = isEdit
    ? startingPlanned
      ? "Let's go"
      : "Edit workout"
    : status === "planned"
      ? "Plan a workout"
      : "Log a workout";

  const saveLabel =
    isEdit && !startingPlanned
      ? "Save changes"
      : status === "planned"
        ? "Add to plan"
        : "Finish workout";

  const today = new Date();
  const dateChips =
    status === "planned"
      ? [today, addDays(today, 1)]
      : [today, addDays(today, -1)];

  return (
    <form onSubmit={handleSubmit} className='pb-40 pt-5' noValidate>
      <div className='flex items-center justify-between gap-3'>
        <h1 className='font-display text-3xl font-bold tracking-tight'>
          {title}
        </h1>

        {!isEdit && pastWorkouts.length > 0 && (
          <Sheet open={repeatOpen} onOpenChange={setRepeatOpen}>
            <SheetTrigger asChild>
              <button
                type='button'
                className='flex h-10 shrink-0 items-center gap-1.5 rounded-full border bg-card px-4 text-sm font-semibold hover:border-primary hover:text-primary'
              >
                <History className='size-4' aria-hidden /> Repeat
              </button>
            </SheetTrigger>
            <SheetContent
              side='bottom'
              className='pb-safe max-h-[85dvh] overflow-y-auto rounded-t-xl'
            >
              <SheetTitle className='font-display text-xl'>
                Repeat a past workout
              </SheetTitle>
              <SheetDescription className='mb-4'>
                Fills everything in. You can change anything before saving.
              </SheetDescription>
              <ul className='space-y-2'>
                {pastWorkouts.map((w) => {
                  const t = getType(w.tag);
                  const Icon = t.icon;
                  const summary = (w.exerciseObj || [])
                    .map((ex) => ex.exercise)
                    .filter(Boolean)
                    .slice(0, 4)
                    .join(", ");
                  return (
                    <li key={w._id}>
                      <button
                        type='button'
                        onClick={() => repeatWorkout(w)}
                        className='flex w-full items-center gap-3 rounded-lg border bg-card p-3 text-left hover:border-primary'
                      >
                        <span className='flex size-10 shrink-0 items-center justify-center rounded-md bg-primary-soft text-primary-soft-foreground'>
                          <Icon className='size-5' aria-hidden />
                        </span>
                        <span className='min-w-0 flex-1'>
                          <span className='flex items-baseline justify-between gap-2'>
                            <span className='truncate font-semibold'>
                              {w.workoutName || t.label}
                            </span>
                            <span className='shrink-0 text-xs text-muted-foreground'>
                              {relativeDay(w.date)}
                            </span>
                          </span>
                          {summary && (
                            <span className='mt-0.5 block truncate text-sm text-muted-foreground'>
                              {summary}
                            </span>
                          )}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </SheetContent>
          </Sheet>
        )}
      </div>

      <div aria-live='polite'>
        {notice && (
          <div className='mt-4 flex animate-slide-up items-start justify-between gap-3 rounded-lg bg-primary-soft p-3 text-sm text-primary-soft-foreground'>
            <p>{notice}</p>
            {useDraft && (
              <button
                type='button'
                onClick={startOver}
                className='shrink-0 font-semibold underline underline-offset-2'
              >
                Start over
              </button>
            )}
          </div>
        )}
      </div>

      {/* Done / Planned */}
      {!startingPlanned && (
        <fieldset className='mt-5'>
          <legend className='sr-only'>
            Did you do it, or is it for later?
          </legend>
          <div className='grid grid-cols-2 gap-1 rounded-lg bg-muted p-1'>
            {[
              ["completed", "I did it"],
              ["planned", "Plan for later"],
            ].map(([value, label]) => (
              <label
                key={value}
                className={`flex h-11 cursor-pointer items-center justify-center rounded-md text-sm font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring ${
                  status === value
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <input
                  type='radio'
                  name='status'
                  value={value}
                  checked={status === value}
                  onChange={() => setStatus(value)}
                  className='sr-only'
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {/* Workout type */}
      <fieldset className='mt-5'>
        <legend className='mb-2 text-sm font-semibold text-muted-foreground'>
          Type
        </legend>
        <div className='-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]'>
          {WORKOUT_TYPES.map((t) => {
            const Icon = t.icon;
            const selected = tag === t.tag;
            return (
              <label
                key={t.tag}
                className={`flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring ${
                  selected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-card hover:border-primary"
                }`}
              >
                <input
                  type='radio'
                  name='type'
                  value={t.tag}
                  checked={selected}
                  onChange={() => setTag(t.tag)}
                  className='sr-only'
                />
                <Icon className='size-4' aria-hidden />
                {t.label}
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* When and details */}
      <div className='mt-5 space-y-4 rounded-xl border bg-card p-4 shadow-sm'>
        <div>
          <div className='mb-1.5 flex items-center justify-between gap-2'>
            <label htmlFor='date' className='text-sm font-semibold'>
              Date
            </label>
            <div className='flex gap-1.5'>
              {dateChips.map((d) => {
                const value = toDateInput(d);
                return (
                  <button
                    key={value}
                    type='button'
                    onClick={() => setDate(value)}
                    aria-pressed={date === value}
                    className={`h-8 rounded-full px-3 text-xs font-semibold ${
                      date === value
                        ? "bg-foreground text-background"
                        : "bg-muted text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {relativeDay(d)}
                  </button>
                );
              })}
            </div>
          </div>
          <input
            id='date'
            type='date'
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={inputClass}
            required
          />
        </div>

        <div className='grid grid-cols-2 gap-3'>
          {status === "planned" && (
            <Field id='scheduledTime' label='Time' hint='optional'>
              <input
                id='scheduledTime'
                type='time'
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                className={inputClass}
              />
            </Field>
          )}
          <Field id='duration' label='Minutes'>
            <input
              id='duration'
              type='text'
              inputMode='numeric'
              placeholder='45'
              value={fields.duration}
              onChange={(e) =>
                setField("duration", e.target.value.replace(/[^\d]/g, ""))
              }
              className={inputClass}
            />
          </Field>
          {status === "completed" &&
            !isEdit &&
            !fields.duration &&
            elapsedMin >= 5 && (
              <div className='flex items-end'>
                <button
                  type='button'
                  onClick={() => setField("duration", String(elapsedMin))}
                  className='flex h-12 w-full items-center justify-center gap-1.5 rounded-md border border-dashed text-sm font-semibold text-muted-foreground hover:border-primary hover:text-primary'
                >
                  <Timer className='size-4' aria-hidden /> Use {elapsedMin} min
                </button>
              </div>
            )}
        </div>

        {type.fields.length > 0 && (
          <div className='grid grid-cols-2 gap-3'>
            {type.fields.map((f) => (
              <div key={f.name} className={f.wide ? "col-span-2" : ""}>
                <Field
                  id={f.name}
                  label={f.label}
                  hint={f.wide ? "optional" : undefined}
                >
                  <input
                    id={f.name}
                    type='text'
                    inputMode={f.numeric ? "decimal" : undefined}
                    autoCapitalize={f.numeric ? undefined : "words"}
                    placeholder={f.placeholder}
                    value={fields[f.name]}
                    onChange={(e) =>
                      setField(
                        f.name,
                        f.numeric
                          ? e.target.value.replace(/[^\d.]/g, "")
                          : e.target.value,
                      )
                    }
                    className={inputClass}
                  />
                </Field>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Exercises */}
      {type.exercises && (
        <section aria-labelledby='exercises-heading' className='mt-6 space-y-3'>
          <h2 id='exercises-heading' className='font-display text-xl font-bold'>
            Exercises
          </h2>
          {status === "completed" && (
            <p className='text-sm text-muted-foreground'>
              Tap <span className='font-semibold text-foreground'>✓</span> as
              you finish each set. A blank set fills in from last time, and the
              rest timer starts.
            </p>
          )}
          {exercises.map((ex, i) => {
            const key = ex.exercise.trim().toLowerCase();
            const used = new Set(
              exercises.map((e) => e.exercise.trim().toLowerCase()),
            );
            return (
              <ExerciseCard
                key={i}
                index={i}
                exercise={ex}
                onChange={(next) => updateExercise(i, next)}
                onRemove={() => removeExercise(i)}
                onSetDone={startRest}
                last={lastSets.get(key)}
                best={bestWeights.get(key)}
                suggestions={recentNames
                  .filter((n) => !used.has(n.toLowerCase()))
                  .slice(0, 8)}
              />
            );
          })}
          <datalist id='exercise-names'>
            {exerciseNames.map((n) => (
              <option key={n} value={n} />
            ))}
          </datalist>
          <button
            type='button'
            onClick={addExercise}
            className='flex h-14 w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed font-semibold text-muted-foreground hover:border-primary hover:text-primary'
          >
            <Plus className='size-5' aria-hidden /> Add exercise
          </button>
        </section>
      )}

      <div aria-live='assertive'>
        {error && (
          <p className='mt-4 rounded-lg bg-destructive/10 p-3 text-sm font-medium text-destructive'>
            {error}
          </p>
        )}
      </div>

      <RestTimer rest={rest} onAdjust={adjustRest} onClose={closeRest} />

      {/* Save bar, in thumb reach */}
      <div className='pb-safe fixed inset-x-0 bottom-0 z-20 border-t bg-background/90 px-4 pt-3 backdrop-blur-lg'>
        <div className='mx-auto flex max-w-2xl items-center gap-3'>
          <Link
            href='/dashboard'
            aria-label='Cancel and go back'
            className='flex size-14 shrink-0 items-center justify-center rounded-xl border bg-card text-muted-foreground hover:text-foreground'
          >
            <X className='size-6' aria-hidden />
          </Link>
          <button
            type='submit'
            disabled={submitting}
            className='h-14 flex-1 rounded-xl bg-primary font-display text-lg font-bold text-primary-foreground shadow-lg shadow-primary/25 transition-transform active:scale-[0.98] disabled:opacity-60'
          >
            {submitting ? "Saving…" : saveLabel}
          </button>
        </div>
      </div>
    </form>
  );
};

const Field = ({ id, label, hint, children }) => (
  <div>
    <label htmlFor={id} className='mb-1.5 block text-sm font-semibold'>
      {label}
      {hint && (
        <span className='ml-1 font-normal text-muted-foreground'>({hint})</span>
      )}
    </label>
    {children}
  </div>
);

export default LogWorkout;
