"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import LogWorkout from "@/components/log/LogWorkout";

const EditForm = () => {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  if (!id) {
    return (
      <p className='p-6 text-center text-muted-foreground'>
        No workout selected.
      </p>
    );
  }
  return <LogWorkout key={id} workoutId={id} />;
};

const EditWorkoutPage = () => (
  <Suspense
    fallback={<p className='p-6 text-center text-muted-foreground'>Loading…</p>}
  >
    <EditForm />
  </Suspense>
);

export default EditWorkoutPage;
