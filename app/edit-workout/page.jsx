"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import LogWorkout from "@/components/log/LogWorkout";

const EditForm = () => {
  const id = useSearchParams().get("id");
  if (!id) {
    return <p className='p-6 text-center text-slate-400'>No workout selected.</p>;
  }
  return <LogWorkout key={id} workoutId={id} />;
};

const EditWorkoutPage = () => (
  <Suspense fallback={<p className='p-6 text-center text-slate-400'>Loading…</p>}>
    <EditForm />
  </Suspense>
);

export default EditWorkoutPage;
