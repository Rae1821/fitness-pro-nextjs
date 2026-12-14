import { connectToDB } from "@/utils/database";
import Workout from "@/models/workout";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const GET = async (request, { params }) => {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return new Response("Unauthorized", { status: 401 });
    }
    await connectToDB();

    const workout = await Workout.findById((await params).id).populate("creator");

    if (!workout) return new Response("workout not found", { status: 404 });
    if (workout.creator._id.toString() !== session.user.id) {
      return new Response("Forbidden", { status: 403 });
    }

    return new Response(JSON.stringify(workout), { status: 200 });
  } catch (error) {
    return new Response("Failed to fetch all workouts", { status: 500 });
  }
};

export const PATCH = async (request, { params }) => {
  const {
    date,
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
    status,
    scheduledTime,
  } = await request.json();

  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return new Response("Unauthorized", { status: 401 });
    }

    await connectToDB();

    // find the existing workout by id
    const { id } = await params;
    const existingWorkout = await Workout.findById(id).where(
      "creator",
      session.user.id
    );

    if (!existingWorkout) {
      return new Response("Workout not found", { status: 404 });
    }
    if (existingWorkout.creator.toString() !== session.user.id) {
      return new Response("Forbidden", { status: 403 });
    }

    // update the workout with new data (only if provided)
    if (date !== undefined) existingWorkout.date = date;
    if (workoutName !== undefined) existingWorkout.workoutName = workoutName;
    if (workoutFocus !== undefined) existingWorkout.workoutFocus = workoutFocus;
    if (tag !== undefined) existingWorkout.tag = tag;
    if (instructor !== undefined) existingWorkout.instructor = instructor;
    if (time !== undefined) existingWorkout.time = time;
    if (intervals !== undefined) existingWorkout.intervals = intervals;
    if (speedHigh !== undefined) existingWorkout.speedHigh = speedHigh;
    if (speedLow !== undefined) existingWorkout.speedLow = speedLow;
    if (incline !== undefined) existingWorkout.incline = incline;
    if (duration !== undefined) existingWorkout.duration = duration;
    if (distance !== undefined) existingWorkout.distance = distance;
    if (exerciseObj !== undefined) existingWorkout.exerciseObj = exerciseObj;
    if (status !== undefined) existingWorkout.status = status;
    if (scheduledTime !== undefined)
      existingWorkout.scheduledTime = scheduledTime;

    await existingWorkout.save();

    return new Response("Successfully updated workout", { status: 200 });
  } catch (error) {
    return new Response("Failed to update workout", { status: 500 });
  }
};

export const DELETE = async (request, { params }) => {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return new Response("Unauthorized", { status: 401 });
    }

    await connectToDB();

    // find the workout by id and remove it
    const { id } = await params;
    // Only deletes it if it belongs to the signed-in user
    const existingWorkout = await Workout.findOneAndDelete({
      _id: id,
      creator: session.user.id,
    });

    if (!existingWorkout) {
      return new Response("Workout not found", { status: 404 });
    }

    return new Response("Workout deleted", { status: 200 });
  } catch (error) {
    return new Response("Failed to delete workout", { status: 500 });
  }
};
