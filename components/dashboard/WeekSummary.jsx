// Mon–Sun strip showing which days this week have a completed workout.
const DAY_LABELS = ["M", "T", "W", "T", "F", "S", "S"];

const startOfWeek = (d) => {
  const date = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const day = (date.getDay() + 6) % 7; // Monday = 0
  date.setDate(date.getDate() - day);
  return date;
};

const sameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const WeekSummary = ({ workouts }) => {
  const today = new Date();
  const monday = startOfWeek(today);
  const days = DAY_LABELS.map((label, i) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    const done = workouts.some((w) => sameDay(new Date(w.date), date));
    return { label, date, done, isToday: sameDay(date, today) };
  });
  const count = days.filter((d) => d.done).length;

  return (
    <div className='mx-auto my-6 w-full max-w-xl rounded-2xl bg-slate-900/60 p-4'>
      <div className='mb-3 flex items-baseline justify-between'>
        <h2 className='font-semibold text-slate-100'>This week</h2>
        <span className='text-sm text-slate-400'>
          {count === 0
            ? "No workouts yet. Today's a good day!"
            : `${count} day${count === 1 ? "" : "s"} active 💪`}
        </span>
      </div>
      <div className='grid grid-cols-7 gap-2'>
        {days.map((d, i) => (
          <div key={i} className='flex flex-col items-center gap-1'>
            <span
              className={`text-xs ${d.isToday ? "font-bold text-cyan-300" : "text-slate-500"}`}
            >
              {d.label}
            </span>
            <span
              className={`flex size-9 items-center justify-center rounded-full text-sm ${
                d.done
                  ? "bg-cyan-500 font-bold text-slate-950"
                  : d.isToday
                    ? "border border-cyan-400/60 text-slate-300"
                    : "bg-slate-800/60 text-slate-500"
              }`}
            >
              {d.done ? "✓" : d.date.getDate()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WeekSummary;
