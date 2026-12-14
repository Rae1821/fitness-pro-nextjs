import { connectToDB } from "@/utils/database";
import Workout from "@/models/workout";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const POST = async (req) => {
  const {
    date,
    status = "completed",
    scheduledTime,
    workoutName,
    workoutFocus,
    tag,
    instructor,
    time,
    intervals,
    speedHigh,
    speedLow,
    incline,
    duration,
    distance,
    exerciseObj,
  } = await req.json();

  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return new Response("Unauthorized", { status: 401 });
    }

    await connectToDB();

    // Create a new workout document
    const newWorkout = new Workout({
      creator: session.user.id,
      date,
      status,
      scheduledTime,
      workoutName,
      workoutFocus,
      tag,
      instructor,
      time,
      intervals,
      speedHigh,
      speedLow,
      incline,
      duration,
      distance,
      exerciseObj: (exerciseObj || []).map((exercise) => ({
        exercise: exercise.exercise,
        sets: exercise.sets,
        weight: exercise.weight,
        rep1: exercise.rep1,
        rep2: exercise.rep2,
        rep3: exercise.rep3,
        // Every set with its own weight; without this, sets past the
        // third and per-set weights were lost on save
        setList: exercise.setList || [],
      })),
    });

    // Save the new workout
    await newWorkout.save();

    return new Response(JSON.stringify(newWorkout), { status: 201 });
  } catch (error) {
    return new Response("Failed to create a new workout", { status: 500 });
  }
};
