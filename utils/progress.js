// Progress numbers for the dashboard: streaks, monthly counts, weekly bars.
// All take the list of workouts from the API and only count completed ones.

import { addDays, startOfWeek, toDateInput } from "@/utils/dates";

export const completedOnly = (workouts) =>
  workouts.filter((w) => w.status !== "planned");

// Consecutive weeks (Mon–Sun) with at least one workout. The current week
// counts if it already has one; if not, the streak is still alive from last
// week, since there are days left to keep it going.
export const weekStreak = (workouts, now = new Date()) => {
  const weeks = new Set(
    completedOnly(workouts).map((w) => toDateInput(startOfWeek(w.date))),
  );
  let week = startOfWeek(now);
  if (!weeks.has(toDateInput(week))) week = addDays(week, -7);
  let streak = 0;
  while (weeks.has(toDateInput(week))) {
    streak++;
    week = addDays(week, -7);
  }
  return streak;
};

export const countInMonth = (workouts, year, month) =>
  completedOnly(workouts).filter((w) => {
    const d = new Date(w.date);
    return d.getFullYear() === year && d.getMonth() === month;
  }).length;

export const countInYear = (workouts, year) =>
  completedOnly(workouts).filter((w) => new Date(w.date).getFullYear() === year)
    .length;

// Workouts per week for the last `n` weeks, oldest first
export const weeklyCounts = (workouts, n = 12, now = new Date()) => {
  const thisWeek = startOfWeek(now);
  const buckets = Array.from({ length: n }, (_, i) => ({
    start: addDays(thisWeek, -7 * (n - 1 - i)),
    count: 0,
  }));
  const index = new Map(buckets.map((b, i) => [toDateInput(b.start), i]));
  for (const w of completedOnly(workouts)) {
    const i = index.get(toDateInput(startOfWeek(w.date)));
    if (i !== undefined) buckets[i].count++;
  }
  return buckets;
};
