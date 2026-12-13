"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

// All of the signed-in user's workouts (planned and completed).
export const useWorkoutHistory = () => {
  const { data: session } = useSession();
  const userId = session?.user?.id;
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch(`/api/users/${userId}/posts`);
        if (!res.ok) throw new Error(await res.text());
        const data = await res.json();
        if (!cancelled) setWorkouts(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error("Couldn't load workouts", e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  return { workouts, setWorkouts, loading };
};
