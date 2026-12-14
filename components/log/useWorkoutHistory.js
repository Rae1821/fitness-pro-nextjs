"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";

// All of the signed-in user's workouts (planned and completed).
export const useWorkoutHistory = () => {
  const { data: session, status } = useSession();
  const userId = session?.user?.id;
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    if (!userId) return;
    try {
      const res = await fetch(`/api/users/${userId}/posts`);
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setWorkouts(Array.isArray(data) ? data : []);
      setError(false);
    } catch (e) {
      console.error("Couldn't load workouts", e);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  // Signed out: nothing to wait for
  useEffect(() => {
    if (status === "unauthenticated") setLoading(false);
  }, [status]);

  return { workouts, setWorkouts, loading, error, reload: load };
};
