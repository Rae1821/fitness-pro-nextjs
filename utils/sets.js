// Helpers for exercise sets. Workouts saved before the revamp store one
// weight plus rep1-rep3; newer ones store a setList of { weight, reps }.
// Everything that reads sets should go through getSets so both formats work.

export const getSets = (exer) => {
  if (!exer) return [];
  if (Array.isArray(exer.setList) && exer.setList.length > 0) {
    return exer.setList.map((s) => ({
      weight: Number(s.weight) || 0,
      reps: Number(s.reps) || 0,
    }));
  }
  const weight = Number(exer.weight) || 0;
  return [exer.rep1, exer.rep2, exer.rep3]
    .map((r) => Number(r) || 0)
    .filter((reps) => reps > 0)
    .map((reps) => ({ weight, reps }));
};

// "135×8 · 135×8 · 140×6" (or "8 · 8 · 6" for bodyweight)
export const formatSets = (sets) =>
  sets
    .map((s) => (s.weight ? `${s.weight}×${s.reps}` : `${s.reps}`))
    .join(" · ");

// Convert the form's exercises into what the API stores. Old fields are
// filled in too so older screens (and stats) keep working.
// Set state may carry UI-only fields (like `done`), which are dropped here.
export const toExerciseObj = (exercises) =>
  exercises
    .filter((ex) => ex.exercise.trim() !== "")
    .map((ex) => {
      const setList = ex.sets
        .map((s) => ({
          weight: Number(s.weight) || 0,
          reps: Number(s.reps) || 0,
        }))
        .filter((s) => s.reps > 0 || s.weight > 0);
      return {
        exercise: ex.exercise.trim(),
        sets: setList.length,
        weight: setList[0]?.weight || 0,
        rep1: setList[0]?.reps || 0,
        rep2: setList[1]?.reps || 0,
        rep3: setList[2]?.reps || 0,
        setList,
      };
    });

// Convert stored exercises back into editable form state.
export const fromExerciseObj = (exerciseObj = []) =>
  exerciseObj.map((exer) => {
    const sets = getSets(exer);
    return {
      exercise: exer.exercise || "",
      sets: (sets.length ? sets : [{ weight: 0, reps: 0 }]).map((s) => ({
        weight: s.weight ? String(s.weight) : "",
        reps: s.reps ? String(s.reps) : "",
      })),
    };
  });

// Heaviest weight ever lifted for each exercise (sets with at least one rep).
// Returns a Map of lowercased name -> weight. Used to spot personal records.
export const bestWeightByExercise = (workouts) => {
  const map = new Map();
  for (const w of workouts) {
    if (w.status === "planned") continue;
    for (const exer of w.exerciseObj || []) {
      const key = (exer.exercise || "").trim().toLowerCase();
      if (!key) continue;
      for (const s of getSets(exer)) {
        if (s.reps > 0 && s.weight > (map.get(key) || 0)) {
          map.set(key, s.weight);
        }
      }
    }
  }
  return map;
};

// Most recent sets for each exercise name, from a list of workouts.
// Returns a Map of lowercased name -> { name, sets, date }.
export const lastSetsByExercise = (workouts) => {
  const map = new Map();
  const sorted = [...workouts]
    .filter((w) => w.status !== "planned")
    .sort((a, b) => new Date(b.date) - new Date(a.date));
  for (const w of sorted) {
    for (const exer of w.exerciseObj || []) {
      const name = (exer.exercise || "").trim();
      if (!name) continue;
      const key = name.toLowerCase();
      if (map.has(key)) continue;
      const sets = getSets(exer);
      if (sets.length) map.set(key, { name, sets, date: w.date });
    }
  }
  return map;
};
