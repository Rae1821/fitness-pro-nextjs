import { connectToDB } from "@/utils/database";
import Workout from "@/models/workout";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const GET = async (request) => {
  const { searchParams } = new URL(request.url);
  const startDate = searchParams.get("startDate");
  const endDate = searchParams.get("endDate");

  if (!startDate || !endDate) {
    return new Response("Missing required parameters", { status: 400 });
  }

  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return new Response("Unauthorized", { status: 401 });
    }
    const userId = session.user.id;
    await connectToDB();

    const workouts = await Workout.find({
      creator: userId,
      date: {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      },
    })
      .populate("creator", "id username image")
      .sort({ date: 1 });

    return new Response(JSON.stringify(workouts), { status: 200 });
  } catch (error) {
    console.error("Error fetching calendar workouts:", error);
    return new Response("Failed to fetch calendar workouts", { status: 500 });
  }
};
