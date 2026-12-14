import { Dumbbell, HeartPulse, Smartphone, Users, Zap } from "lucide-react";

// The workout types and the extra fields each one asks for.
// `tag` is what's stored in the database (always lowercase).
export const WORKOUT_TYPES = [
  {
    tag: "strength",
    label: "Strength",
    icon: Dumbbell,
    exercises: true,
    fields: [
      { name: "workoutName", label: "Focus", placeholder: "Legs", wide: true },
    ],
  },
  {
    tag: "cardio",
    label: "Cardio",
    icon: HeartPulse,
    fields: [
      {
        name: "workoutName",
        label: "Activity",
        placeholder: "Treadmill run",
        wide: true,
      },
      {
        name: "distance",
        label: "Distance (mi)",
        placeholder: "2",
        numeric: true,
      },
      { name: "incline", label: "Incline", placeholder: "1", numeric: true },
      {
        name: "speedLow",
        label: "Speed low",
        placeholder: "3.0",
        numeric: true,
      },
      {
        name: "speedHigh",
        label: "Speed high",
        placeholder: "6.0",
        numeric: true,
      },
      {
        name: "intervals",
        label: "Intervals",
        placeholder: "0",
        numeric: true,
      },
    ],
  },
  {
    tag: "class",
    label: "Class",
    icon: Users,
    fields: [
      {
        name: "workoutName",
        label: "Class name",
        placeholder: "Spin",
        wide: true,
      },
      { name: "workoutFocus", label: "Focus", placeholder: "Abs" },
      { name: "instructor", label: "Instructor", placeholder: "Name" },
      { name: "time", label: "Class time", placeholder: "5:30pm" },
    ],
  },
  {
    tag: "hiit",
    label: "HIIT",
    icon: Zap,
    exercises: true,
    fields: [
      { name: "workoutName", label: "Name", placeholder: "Tabata", wide: true },
    ],
  },
  {
    tag: "app",
    label: "App",
    icon: Smartphone,
    fields: [
      { name: "workoutName", label: "App", placeholder: "FitOn", wide: true },
      { name: "workoutFocus", label: "Focus", placeholder: "Abs" },
      { name: "instructor", label: "Instructor", placeholder: "Name" },
    ],
  },
];

export const getType = (tag) =>
  WORKOUT_TYPES.find((t) => t.tag === (tag || "").toLowerCase()) ||
  WORKOUT_TYPES[0];
