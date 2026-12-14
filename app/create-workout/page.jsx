import { Suspense } from "react";
import LogWorkout from "@/components/log/LogWorkout";

const CreateWorkoutPage = () => (
  <Suspense
    fallback={<p className='p-6 text-center text-muted-foreground'>Loading…</p>}
  >
    <LogWorkout />
  </Suspense>
);

export default CreateWorkoutPage;
