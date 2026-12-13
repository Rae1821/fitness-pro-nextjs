import { Suspense } from "react";
import LogWorkout from "@/components/log/LogWorkout";

const CreateWorkoutPage = () => (
  <Suspense fallback={<p className='p-6 text-center text-slate-400'>Loading…</p>}>
    <LogWorkout />
  </Suspense>
);

export default CreateWorkoutPage;
