"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Pencil, Repeat2, Trash2 } from "lucide-react";
import { getType } from "@/components/log/workoutTypes";
import { formatSets, getSets } from "@/utils/sets";
import { relativeDay } from "@/utils/dates";

// The short line under a workout's name
export const workoutMeta = (w) => {
  const t = getType(w.tag);
  const parts = [t.label];
  if (w.duration) parts.push(`${w.duration} min`);
  const exCount = (w.exerciseObj || []).filter((e) => e.exercise).length;
  if (exCount) parts.push(`${exCount} exercise${exCount === 1 ? "" : "s"}`);
  if (w.distance) parts.push(`${w.distance} mi`);
  return parts.join(" · ");
};

const Detail = ({ label, value }) =>
  value ? (
    <div>
      <dt className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
        {label}
      </dt>
      <dd className='tabular mt-0.5 font-display text-lg font-semibold'>
        {value}
      </dd>
    </div>
  ) : null;

const WorkoutItem = ({ workout: w, onDelete, showDate = true }) => {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const t = getType(w.tag);
  const Icon = t.icon;
  const panelId = `workout-${w._id}`;
  const exercises = (w.exerciseObj || []).filter((e) => e.exercise);

  const remove = async () => {
    setDeleting(true);
    const ok = await onDelete(w);
    if (!ok) setDeleting(false);
  };

  return (
    <li className='overflow-hidden rounded-xl border bg-card shadow-sm'>
      <button
        type='button'
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={panelId}
        className='flex w-full items-center gap-3 p-3 text-left'
      >
        <span className='flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary-soft-foreground'>
          <Icon className='size-5' aria-hidden />
        </span>
        <span className='min-w-0 flex-1'>
          <span className='block truncate font-semibold'>
            {w.workoutName || t.label}
          </span>
          <span className='block truncate text-sm text-muted-foreground'>
            {workoutMeta(w)}
          </span>
        </span>
        {showDate && (
          <span className='shrink-0 text-right text-xs font-medium text-muted-foreground'>
            {relativeDay(w.date)}
          </span>
        )}
        <ChevronDown
          className={`size-5 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>

      <div id={panelId} hidden={!open} className='border-t px-4 pb-4 pt-3'>
        {exercises.length > 0 && (
          <ul className='divide-y'>
            {exercises.map((ex, i) => (
              <li
                key={i}
                className='flex items-baseline justify-between gap-3 py-2'
              >
                <span className='font-medium'>{ex.exercise}</span>
                <span className='tabular text-right text-sm text-muted-foreground'>
                  {formatSets(getSets(ex)) || "No sets"}
                </span>
              </li>
            ))}
          </ul>
        )}

        {(w.tag === "cardio" || w.tag === "class" || w.tag === "app") && (
          <dl className='grid grid-cols-3 gap-3'>
            <Detail
              label='Distance'
              value={w.distance ? `${w.distance} mi` : ""}
            />
            <Detail
              label='Speed'
              value={
                w.speedHigh
                  ? `${w.speedLow ? `${w.speedLow}–` : ""}${w.speedHigh}`
                  : ""
              }
            />
            <Detail label='Incline' value={w.incline || ""} />
            <Detail label='Intervals' value={w.intervals || ""} />
            <Detail label='Focus' value={w.workoutFocus} />
            <Detail label='Instructor' value={w.instructor} />
            <Detail label='Class time' value={w.time} />
          </dl>
        )}

        {confirming ? (
          <div
            role='alertdialog'
            aria-label='Delete this workout?'
            className='mt-4 flex flex-wrap items-center gap-2 rounded-lg bg-destructive/10 p-3'
          >
            <p className='flex-1 text-sm font-medium'>
              Delete this workout? This can&apos;t be undone.
            </p>
            <div className='flex gap-2'>
              <button
                type='button'
                onClick={() => setConfirming(false)}
                className='h-10 rounded-md px-4 text-sm font-semibold hover:bg-background'
                autoFocus
              >
                Keep it
              </button>
              <button
                type='button'
                onClick={remove}
                disabled={deleting}
                className='h-10 rounded-md bg-destructive px-4 text-sm font-semibold text-destructive-foreground disabled:opacity-60'
              >
                {deleting ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        ) : (
          <div className='mt-4 flex gap-2'>
            <Link
              href={`/create-workout?repeat=${w._id}`}
              className='flex h-11 flex-1 items-center justify-center gap-1.5 rounded-md bg-primary text-sm font-semibold text-primary-foreground'
            >
              <Repeat2 className='size-4' aria-hidden /> Do again
            </Link>
            <Link
              href={`/edit-workout?id=${w._id}`}
              className='flex h-11 flex-1 items-center justify-center gap-1.5 rounded-md bg-secondary text-sm font-semibold text-secondary-foreground hover:bg-accent'
            >
              <Pencil className='size-4' aria-hidden /> Edit
            </Link>
            <button
              type='button'
              onClick={() => setConfirming(true)}
              aria-label={`Delete ${w.workoutName || t.label} from ${relativeDay(w.date)}`}
              className='flex size-11 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive'
            >
              <Trash2 className='size-5' aria-hidden />
            </button>
          </div>
        )}
      </div>
    </li>
  );
};

export default WorkoutItem;
