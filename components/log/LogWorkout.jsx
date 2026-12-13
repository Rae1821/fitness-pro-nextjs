"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Plus, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useWorkoutHistory } from "@/components/log/useWorkoutHistory";
import ExerciseCard, { inputClass } from "@/components/log/ExerciseCard";
import { WORKOUT_TYPES, getType } from "@/components/log/workoutTypes";
import {
  fromExerciseObj,
  lastSetsByExercise,
  toExerciseObj,
} from "@/utils/sets";

// yyyy-mm-dd in local time, for <input type="date">
const toDateInput = (d) => {
  const date = new Date(d);
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

// Noon local time, so the day doesn't shift across time zones
const fromDateInput = (s) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
};

const emptyExercise = () => ({
  exercise: "",
  sets: [{ weight: "", reps: "" }],
});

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

const LogWorkout = ({ workoutId }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isEdit = Boolean(workoutId);

  const { workouts: history } = useWorkoutHistory();

  const [tag, setTag] = useState("strength");
  const [status, setStatus] = useState(
    searchParams.get("status") === "planned" ? "planned" : "completed"
  );
  const [date, setDate] = useState(() => {
    const urlDate = searchParams.get("date");
    return urlDate || toDateInput(new Date());
  });
  const [scheduledTime, setScheduledTime] = useState("");
  const [fields, setFields] = useState(emptyFields);
  const [exercises, setExercises] = useState([emptyExercise()]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(!isEdit);
  const [repeatOpen, setRepeatOpen] = useState(false);

  const type = getType(tag);

  // Load the workout when editing
  useEffect(() => {
    if (!workoutId) return;
    const load = async () => {
      try {
        const res = await fetch(`/api/workout/${workoutId}`);
        if (!res.ok) throw new Error(await res.text());
        const w = await res.json();
        setTag((w.tag || "strength").toLowerCase());
        setStatus(w.status || "completed");
        setDate(toDateInput(w.date));
        setScheduledTime(w.scheduledTime || "");
        setFields(fieldsFromWorkout(w));
        const ex = fromExerciseObj(w.exerciseObj);
        setExercises(ex.length ? ex : [emptyExercise()]);
      } catch (e) {
        setError("Couldn't load this workout.");
      } finally {
        setLoaded(true);
      }
    };
    load();
  }, [workoutId]);

  const lastSets = useMemo(() => lastSetsByExercise(history), [history]);
  const exerciseNames = useMemo(
    () => [...lastSets.values()].map((v) => v.name).sort(),
    [lastSets]
  );

  const pastWorkouts = useMemo(
    () =>
      [...history]
        .filter((w) => w.status !== "planned" && w._id !== workoutId)
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 30),
    [history, workoutId]
  );

  const setField = (name, value) =>
    setFields((prev) => ({ ...prev, [name]: value }));

  const updateExercise = (index, next) =>
    setExercises((prev) => prev.map((ex, i) => (i === index ? next : ex)));

  const removeExercise = (index) =>
    setExercises((prev) =>
      prev.length === 1 ? [emptyExercise()] : prev.filter((_, i) => i !== index)
    );

  const repeatWorkout = (w) => {
    setTag((w.tag || "strength").toLowerCase());
    setFields(fieldsFromWorkout(w));
    const ex = fromExerciseObj(w.exerciseObj);
    setExercises(ex.length ? ex : [emptyExercise()]);
    setRepeatOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!date) {
      setError("Pick a date.");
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
        }
      );
      if (!res.ok) throw new Error(await res.text());
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError("Couldn't save. Check your connection and try again.");
      setSubmitting(false);
    }
  };

  if (!loaded) {
    return <p className='p-6 text-center text-slate-400'>Loading…</p>;
  }

  const saveLabel = isEdit
    ? "Save changes"
    : status === "planned"
      ? "Plan workout"
      : "Save workout";

  return (
    <form
      onSubmit={handleSubmit}
      className='mx-auto w-full max-w-xl px-4 pb-32 pt-6'
    >
      <div className='mb-5 flex items-center justify-between gap-3'>
        <h1 className='text-2xl font-bold text-slate-100'>
          {isEdit ? "Edit workout" : "Log a workout"}
        </h1>

        {!isEdit && pastWorkouts.length > 0 && (
          <Sheet open={repeatOpen} onOpenChange={setRepeatOpen}>
            <SheetTrigger asChild>
              <Button
                type='button'
                variant='outline'
                size='sm'
                className='border-slate-700 bg-slate-900 text-slate-200'
              >
                <History className='mr-1.5 size-4' /> Repeat past
              </Button>
            </SheetTrigger>
            <SheetContent
              side='bottom'
              className='max-h-[80dvh] overflow-y-auto border-slate-800 bg-slate-950 text-slate-200'
            >
              <SheetTitle className='mb-1 text-slate-100'>
                Repeat a past workout
              </SheetTitle>
              <p className='mb-4 text-sm text-slate-400'>
                Fills in the form. You can change anything before saving.
              </p>
              <ul className='space-y-2'>
                {pastWorkouts.map((w) => {
                  const t = getType(w.tag);
                  const summary = (w.exerciseObj || [])
                    .map((ex) => ex.exercise)
                    .filter(Boolean)
                    .slice(0, 3)
                    .join(", ");
                  return (
                    <li key={w._id}>
                      <button
                        type='button'
                        onClick={() => repeatWorkout(w)}
                        className='w-full rounded-xl bg-slate-900 p-3 text-left hover:bg-slate-800'
                      >
                        <div className='flex items-center justify-between gap-2'>
                          <span className='font-medium text-slate-100'>
                            {t.emoji} {w.workoutName || t.label}
                          </span>
                          <span className='shrink-0 text-xs text-slate-400'>
                            {new Date(w.date).toLocaleDateString(undefined, {
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                        </div>
                        {summary && (
                          <p className='mt-1 truncate text-sm text-slate-400'>
                            {summary}
                          </p>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </SheetContent>
          </Sheet>
        )}
      </div>

      {/* Done / Planned */}
      <div className='mb-4 grid grid-cols-2 rounded-xl bg-slate-900 p-1'>
        {[
          ["completed", "✓ Done"],
          ["planned", "📅 Planned"],
        ].map(([value, label]) => (
          <button
            key={value}
            type='button'
            onClick={() => setStatus(value)}
            className={`rounded-lg py-2.5 text-sm font-semibold transition-colors ${
              status === value
                ? "bg-cyan-500 text-slate-950"
                : "text-slate-300 hover:text-slate-100"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Workout type */}
      <div className='-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1'>
        {WORKOUT_TYPES.map((t) => (
          <button
            key={t.tag}
            type='button'
            onClick={() => setTag(t.tag)}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
              tag === t.tag
                ? "border-cyan-400 bg-cyan-400/15 text-cyan-200"
                : "border-slate-700 text-slate-300 hover:border-slate-500"
            }`}
          >
            {t.emoji} {t.label}
          </button>
        ))}
      </div>

      {/* Date / time / details */}
      <div className='space-y-3 rounded-2xl bg-slate-900/60 p-4'>
        <div className='grid grid-cols-2 gap-3'>
          <Field label='Date'>
            <input
              type='date'
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={inputClass}
              required
            />
          </Field>
          {status === "planned" ? (
            <Field label='Time (optional)'>
              <input
                type='time'
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                className={inputClass}
              />
            </Field>
          ) : (
            <Field label='Minutes'>
              <input
                type='text'
                inputMode='numeric'
                placeholder='30'
                value={fields.duration}
                onChange={(e) =>
                  setField("duration", e.target.value.replace(/[^\d]/g, ""))
                }
                className={inputClass}
              />
            </Field>
          )}
        </div>

        {status === "planned" && (
          <Field label='Minutes'>
            <input
              type='text'
              inputMode='numeric'
              placeholder='30'
              value={fields.duration}
              onChange={(e) =>
                setField("duration", e.target.value.replace(/[^\d]/g, ""))
              }
              className={inputClass}
            />
          </Field>
        )}

        <div className='grid grid-cols-2 gap-3'>
          {type.fields.map((f) => (
            <div key={f.name} className={f.wide ? "col-span-2" : ""}>
              <Field label={f.label}>
                <input
                  type='text'
                  inputMode={f.numeric ? "decimal" : undefined}
                  placeholder={f.placeholder}
                  value={fields[f.name]}
                  onChange={(e) =>
                    setField(
                      f.name,
                      f.numeric
                        ? e.target.value.replace(/[^\d.]/g, "")
                        : e.target.value
                    )
                  }
                  className={inputClass}
                />
              </Field>
            </div>
          ))}
        </div>
      </div>

      {/* Exercises */}
      {type.exercises && (
        <div className='mt-5 space-y-3'>
          <h2 className='text-sm font-semibold uppercase tracking-wide text-slate-400'>
            Exercises
          </h2>
          {exercises.map((ex, i) => (
            <ExerciseCard
              key={i}
              index={i}
              exercise={ex}
              onChange={(next) => updateExercise(i, next)}
              onRemove={() => removeExercise(i)}
              last={lastSets.get(ex.exercise.trim().toLowerCase())}
            />
          ))}
          <datalist id='exercise-names'>
            {exerciseNames.map((n) => (
              <option key={n} value={n} />
            ))}
          </datalist>
          <Button
            type='button'
            variant='outline'
            onClick={() => setExercises((prev) => [...prev, emptyExercise()])}
            className='h-12 w-full border-dashed border-slate-600 bg-transparent text-slate-200 hover:bg-slate-900'
          >
            <Plus className='mr-1.5 size-4' /> Add exercise
          </Button>
        </div>
      )}

      {error && (
        <p className='mt-4 rounded-lg bg-rose-500/15 p-3 text-sm text-rose-200'>
          {error}
        </p>
      )}

      {/* Sticky save bar */}
      <div className='fixed inset-x-0 bottom-0 z-20 border-t border-slate-800 bg-slate-950/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur'>
        <div className='mx-auto flex max-w-xl items-center gap-3'>
          <Link
            href='/dashboard'
            className='p-3 text-sm text-slate-400 hover:text-slate-200'
          >
            Cancel
          </Link>
          <Button
            type='submit'
            disabled={submitting}
            className='h-12 flex-1 bg-cyan-500 text-[16px] font-bold text-slate-950 hover:bg-cyan-400'
          >
            {submitting ? "Saving…" : saveLabel}
          </Button>
        </div>
      </div>
    </form>
  );
};

const Field = ({ label, children }) => (
  <label className='block'>
    <span className='mb-1 block text-xs font-medium text-slate-400'>
      {label}
    </span>
    {children}
  </label>
);

export default LogWorkout;
