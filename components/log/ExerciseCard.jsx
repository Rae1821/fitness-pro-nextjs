"use client";

import { Check, Minus, Plus, Trash2, Trophy } from "lucide-react";
import { formatSets } from "@/utils/sets";
import { shortDate } from "@/utils/dates";

// 17px text: big enough to read at arm's length, and over 16px so iOS
// doesn't zoom in when an input is focused
export const inputClass =
  "h-12 w-full rounded-md border border-input bg-background px-3 text-[17px] text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-0";

const numberInputClass = `${inputClass} px-1 text-center font-display font-semibold tabular`;

const cleanNumber = (v) => v.replace(/[^\d.]/g, "");

const ExerciseCard = ({
  index,
  exercise,
  onChange,
  onRemove,
  onSetDone,
  last,
  best,
  suggestions,
}) => {
  const id = `ex${index}`;
  const name = exercise.exercise.trim();
  const label = name || `Exercise ${index + 1}`;

  const update = (sets) => onChange({ ...exercise, sets });

  const setSet = (i, patch) =>
    update(exercise.sets.map((s, j) => (j === i ? { ...s, ...patch } : s)));

  // What to suggest for a set: last time's same set, else the set above
  const ghostFor = (i) => {
    const prevTime = last?.sets[i] || last?.sets[last.sets.length - 1];
    if (prevTime) {
      return {
        weight: prevTime.weight ? String(prevTime.weight) : "",
        reps: prevTime.reps ? String(prevTime.reps) : "",
      };
    }
    const above = exercise.sets[i - 1];
    return above ? { weight: above.weight, reps: above.reps } : null;
  };

  // A new set copies the one above, so repeating "135 x 8" is one tap
  const addSet = () => {
    const prev = exercise.sets[exercise.sets.length - 1];
    update([
      ...exercise.sets,
      { weight: prev?.weight || "", reps: prev?.reps || "", done: false },
    ]);
  };

  const removeLastSet = () =>
    update(
      exercise.sets.length === 1
        ? [{ weight: "", reps: "", done: false }]
        : exercise.sets.slice(0, -1),
    );

  // Ticking a blank set fills it from the suggestion: the fastest way to
  // log "same as last time"
  const toggleDone = (i) => {
    const s = exercise.sets[i];
    if (s.done) {
      setSet(i, { done: false });
      return;
    }
    const ghost = ghostFor(i);
    const weight = s.weight || ghost?.weight || "";
    const reps = s.reps || ghost?.reps || "";
    if (!reps) {
      document.getElementById(`${id}-set${i}-reps`)?.focus();
      return;
    }
    setSet(i, { weight, reps, done: true });
    onSetDone?.();
  };

  const isPR = (s) =>
    best !== undefined && Number(s.weight) > best && Number(s.reps) > 0;
  const topPR = exercise.sets
    .filter(isPR)
    .reduce((max, s) => Math.max(max, Number(s.weight)), 0);

  const doneCount = exercise.sets.filter((s) => s.done).length;

  return (
    <section
      aria-labelledby={`${id}-name-label`}
      className='rounded-xl border bg-card p-4 shadow-sm'
    >
      <label id={`${id}-name-label`} htmlFor={`${id}-name`} className='sr-only'>
        Exercise {index + 1} name
      </label>
      <input
        id={`${id}-name`}
        type='text'
        list='exercise-names'
        placeholder={index === 0 ? "Exercise, e.g. Squat" : "Exercise name"}
        value={exercise.exercise}
        onChange={(e) => onChange({ ...exercise, exercise: e.target.value })}
        className={`${inputClass} border-transparent bg-muted font-display text-lg font-semibold`}
        autoCapitalize='words'
        autoComplete='off'
      />

      {!name && suggestions.length > 0 && (
        <div className='mt-3'>
          <p className='mb-2 text-xs font-medium text-muted-foreground'>
            Recent exercises
          </p>
          <div className='flex flex-wrap gap-2'>
            {suggestions.map((s) => (
              <button
                key={s}
                type='button'
                onClick={() => onChange({ ...exercise, exercise: s })}
                className='min-h-10 rounded-full border px-3.5 text-sm font-medium hover:border-primary hover:text-primary'
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {(last || topPR > 0) && (
        <div className='mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm'>
          {topPR > 0 && (
            <span className='inline-flex animate-pop-in items-center gap-1 rounded-full bg-primary-soft px-2.5 py-1 text-xs font-bold text-primary-soft-foreground'>
              <Trophy className='size-3.5' aria-hidden />
              New PR · {topPR} lb
            </span>
          )}
          {last && (
            <span className='text-muted-foreground'>
              Last time ({shortDate(last.date)}): {formatSets(last.sets)}
            </span>
          )}
        </div>
      )}

      <div role='group' aria-label={`${label} sets`} className='mt-4'>
        <div
          aria-hidden
          className='grid grid-cols-[1.75rem_minmax(0,1fr)_4.75rem_4rem_2.75rem] items-center gap-2 px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground'
        >
          <span className='text-center'>Set</span>
          <span>Previous</span>
          <span className='text-center'>lbs</span>
          <span className='text-center'>Reps</span>
          <span />
        </div>

        <ol className='mt-1.5 space-y-1.5'>
          {exercise.sets.map((s, i) => {
            const ghost = ghostFor(i);
            const prevTime = last?.sets[i];
            const pr = isPR(s);
            return (
              <li
                key={i}
                className={`grid grid-cols-[1.75rem_minmax(0,1fr)_4.75rem_4rem_2.75rem] items-center gap-2 rounded-lg p-1 transition-colors ${
                  s.done ? "bg-success-soft" : ""
                }`}
              >
                <span className='flex justify-center font-display text-sm font-bold text-muted-foreground'>
                  {pr ? (
                    <>
                      <Trophy className='size-4 text-primary' aria-hidden />
                      <span className='sr-only'>
                        Set {i + 1}, personal record
                      </span>
                    </>
                  ) : (
                    i + 1
                  )}
                </span>

                {prevTime ? (
                  <button
                    type='button'
                    onClick={() =>
                      setSet(i, {
                        weight: prevTime.weight ? String(prevTime.weight) : "",
                        reps: prevTime.reps ? String(prevTime.reps) : "",
                      })
                    }
                    aria-label={`Set ${i + 1}: use last time, ${prevTime.weight ? `${prevTime.weight} pounds for ` : ""}${prevTime.reps} reps`}
                    className='tabular min-h-11 truncate rounded-md text-left text-sm text-muted-foreground hover:text-foreground'
                  >
                    {prevTime.weight
                      ? `${prevTime.weight} × ${prevTime.reps}`
                      : `${prevTime.reps} reps`}
                  </button>
                ) : (
                  <span
                    className='text-sm text-muted-foreground/60'
                    aria-hidden
                  >
                    —
                  </span>
                )}

                <input
                  id={`${id}-set${i}-weight`}
                  type='text'
                  inputMode='decimal'
                  enterKeyHint='next'
                  placeholder={ghost?.weight || "0"}
                  aria-label={`${label}, set ${i + 1}, weight in pounds`}
                  value={s.weight}
                  onChange={(e) =>
                    setSet(i, {
                      weight: cleanNumber(e.target.value),
                      done: false,
                    })
                  }
                  className={numberInputClass}
                />
                <input
                  id={`${id}-set${i}-reps`}
                  type='text'
                  inputMode='numeric'
                  enterKeyHint='done'
                  placeholder={ghost?.reps || "0"}
                  aria-label={`${label}, set ${i + 1}, reps`}
                  value={s.reps}
                  onChange={(e) =>
                    setSet(i, {
                      reps: cleanNumber(e.target.value),
                      done: false,
                    })
                  }
                  className={numberInputClass}
                />

                <button
                  type='button'
                  onClick={() => toggleDone(i)}
                  aria-pressed={Boolean(s.done)}
                  aria-label={`${label}, set ${i + 1} done`}
                  className={`flex size-11 items-center justify-center rounded-md border-2 transition-colors ${
                    s.done
                      ? "border-success bg-success text-background"
                      : "border-input text-muted-foreground hover:border-success hover:text-success"
                  }`}
                >
                  <Check
                    className={`size-5 ${s.done ? "animate-pop-in" : ""}`}
                    strokeWidth={3}
                    aria-hidden
                  />
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <div className='mt-3 flex items-center gap-2'>
        <button
          type='button'
          onClick={addSet}
          className='flex h-11 flex-1 items-center justify-center gap-1.5 rounded-md bg-secondary text-sm font-semibold text-secondary-foreground hover:bg-accent'
        >
          <Plus className='size-4' aria-hidden /> Add set
          {doneCount > 0 && (
            <span className='ml-1 font-normal text-muted-foreground'>
              ({doneCount}/{exercise.sets.length} done)
            </span>
          )}
        </button>
        <button
          type='button'
          onClick={removeLastSet}
          aria-label={`Remove last set from ${label}`}
          className='flex size-11 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground'
        >
          <Minus className='size-5' aria-hidden />
        </button>
        <button
          type='button'
          onClick={onRemove}
          aria-label={`Remove ${label}`}
          className='flex size-11 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive'
        >
          <Trash2 className='size-5' aria-hidden />
        </button>
      </div>
    </section>
  );
};

export default ExerciseCard;
