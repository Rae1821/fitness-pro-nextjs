import { redirect } from "next/navigation";

// Planning now lives on the same page as logging
const PlanWorkoutPage = async ({ searchParams }) => {
  const { date } = await searchParams;
  const params = new URLSearchParams({ status: "planned" });
  if (date) params.set("date", date);
  redirect(`/create-workout?${params}`);
};

export default PlanWorkoutPage;
