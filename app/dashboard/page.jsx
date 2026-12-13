import Link from "next/link";
import { Plus, CalendarDays } from "lucide-react";
import CompletedWorkouts from "@/components/dashboard/CompletedWorkouts";
import TodaysWorkouts from "@/components/dashboard/TodaysWorkouts";
import Greeting from "@/components/dashboard/Greeting";

const MyDashboard = () => {
  return (
    <div className='mx-auto max-w-[1000px] px-4 pb-16 pt-6'>
      <div className='mx-auto max-w-xl'>
        <Greeting />

        <Link
          href='/create-workout'
          className='mt-4 flex h-16 w-full items-center justify-center gap-2 rounded-2xl bg-cyan-500 text-lg font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition-colors hover:bg-cyan-400'
        >
          <Plus className='size-6' /> Log a workout
        </Link>

        <div className='mt-3 grid grid-cols-2 gap-3'>
          <Link
            href='/create-workout?status=planned'
            className='flex h-12 items-center justify-center rounded-xl border border-slate-700 text-sm font-semibold text-slate-200 hover:bg-slate-900'
          >
            📅 Plan one
          </Link>
          <Link
            href='/calendar'
            className='flex h-12 items-center justify-center gap-1.5 rounded-xl border border-slate-700 text-sm font-semibold text-slate-200 hover:bg-slate-900'
          >
            <CalendarDays className='size-4' /> Calendar
          </Link>
        </div>
      </div>

      <TodaysWorkouts />
      <CompletedWorkouts />
    </div>
  );
};

export default MyDashboard;
