import { connectToDB } from "@/utils/database";
import Workout from "@/models/workout";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const GET = async (request, { params }) => {
  try {
    await connectToDB();
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return new Response("Unauthorized", { status: 401 });
    }
    const { id } = await params;
    if (session.user.id !== id) {
      return new Response("Forbidden", { status: 403 });
    }
    const workouts = await Workout.find({
      creator: id,
    }).populate("creator");

    return new Response(JSON.stringify(workouts), { status: 200 });
  } catch (error) {
    return new Response("Failed to fetch all workouts", { status: 500 });
  }
};
