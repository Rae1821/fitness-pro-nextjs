"use client";

import { Plus, X } from "lucide-react";
import { formatSets } from "@/utils/sets";

// 16px text keeps iOS from zooming in on focus
export const inputClass =
  "h-11 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 text-[16px] text-slate-100 placeholder:text-slate-600 focus:border-cyan-400 focus:outline-none";

const cleanNumber = (v) => v.replace(/[^\d.]/g, "");

const ExerciseCard = ({ index, exercise, onChange, onRemove, last }) => {
  const setSet = (i, key, value) =>
    onChange({
      ...exercise,
      sets: exercise.sets.map((s, j) =>
        j === i ? { ...s, [key]: cleanNumber(value) } : s
      ),
    });

  // New set copies the previous one, so repeating "135 x 8" is one tap
  const addSet = () => {
    const prev = exercise.sets[exercise.sets.length - 1] || {
      weight: "",
      reps: "",
    };
    onChange({ ...exercise, sets: [...exercise.sets, { ...prev }] });
  };

  const removeSet = (i) =>
    onChange({
      ...exercise,
      sets:
        exercise.sets.length === 1
          ? [{ weight: "", reps: "" }]
          : exercise.sets.filter((_, j) => j !== i),
    });

  // Fill the sets from last time, when this exercise is still blank
  const useLast = () => {
    if (!last) return;
    onChange({
      ...exercise,
      exercise: last.name,
      sets: last.sets.map((s) => ({
        weight: s.weight ? String(s.weight) : "",
        reps: s.reps ? String(s.reps) : "",
      })),
    });
  };

  const setsAreBlank = exercise.sets.every((s) => !s.weight && !s.reps);

  return (
    <div className='rounded-2xl bg-slate-900/60 p-4'>
      <div className='flex items-start gap-2'>
        <input
          type='text'
          list='exercise-names'
          placeholder={index === 0 ? "Exercise (e.g. Squat)" : "Exercise"}
          value={exercise.exercise}
          onChange={(e) => onChange({ ...exercise, exercise: e.target.value })}
          className={`${inputClass} font-semibold`}
          autoCapitalize='words'
        />
        <button
          type='button'
          onClick={onRemove}
          aria-label='Remove exercise'
          className='flex size-11 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-800 hover:text-slate-200'
        >
          <X className='size-5' />
        </button>
      </div>

      {last && (
        <div className='mt-2 flex items-center justify-between gap-2 text-xs text-slate-400'>
          <span className='truncate'>
            Last time ({new Date(last.date).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
            })}): {formatSets(last.sets)}
          </span>
          {setsAreBlank && (
            <button
              type='button'
              onClick={useLast}
              className='shrink-0 font-semibold text-cyan-300 hover:text-cyan-200'
            >
              Use
            </button>
          )}
        </div>
      )}

      <div className='mt-3 grid grid-cols-[2rem_1fr_1fr_2.75rem] items-center gap-2 text-xs font-medium text-slate-500'>
        <span>Set</span>
        <span>Lbs</span>
        <span>Reps</span>
        <span />
      </div>

      <div className='mt-1 space-y-2'>
        {exercise.sets.map((s, i) => (
          <div
            key={i}
            className='grid grid-cols-[2rem_1fr_1fr_2.75rem] items-center gap-2'
          >
            <span className='text-center text-sm font-semibold text-slate-400'>
              {i + 1}
            </span>
            <input
              type='text'
              inputMode='decimal'
              placeholder='0'
              aria-label={`Set ${i + 1} weight`}
              value={s.weight}
              onChange={(e) => setSet(i, "weight", e.target.value)}
              className={inputClass}
            />
            <input
              type='text'
              inputMode='numeric'
              placeholder='0'
              aria-label={`Set ${i + 1} reps`}
              value={s.reps}
              onChange={(e) => setSet(i, "reps", e.target.value)}
              className={inputClass}
            />
            <button
              type='button'
              onClick={() => removeSet(i)}
              aria-label={`Remove set ${i + 1}`}
              className='flex size-11 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-800 hover:text-slate-300'
            >
              <X className='size-4' />
            </button>
          </div>
        ))}
      </div>

      <button
        type='button'
        onClick={addSet}
        className='mt-3 flex h-10 w-full items-center justify-center rounded-lg bg-slate-800/70 text-sm font-semibold text-slate-200 hover:bg-slate-800'
      >
        <Plus className='mr-1 size-4' /> Add set
      </button>
    </div>
  );
};

export default ExerciseCard;
