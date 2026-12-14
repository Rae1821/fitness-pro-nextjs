import { countInMonth, countInYear, weeklyCounts } from "@/utils/progress";

// Monthly and yearly counts plus a 12-week bar chart, drawn with plain
// elements so it scales, follows the theme, and reads out as a list.
const Progress = ({ workouts, now = new Date() }) => {
  const y = now.getFullYear();
  const m = now.getMonth();
  const prev = new Date(y, m - 1, 1);
  const thisMonth = countInMonth(workouts, y, m);
  const lastMonth = countInMonth(workouts, prev.getFullYear(), prev.getMonth());
  const thisYear = countInYear(workouts, y);
  const diff = thisMonth - lastMonth;
  const monthName = now.toLocaleDateString(undefined, { month: "long" });
  const lastMonthName = prev.toLocaleDateString(undefined, { month: "long" });

  const weeks = weeklyCounts(workouts, 12, now);
  const max = Math.max(3, ...weeks.map((w) => w.count));
  const avg = weeks.reduce((s, w) => s + w.count, 0) / weeks.length;

  return (
    <div className='rounded-xl border bg-card p-4 shadow-sm'>
      <dl className='grid grid-cols-2 gap-4'>
        <div>
          <dt className='text-sm font-semibold text-muted-foreground'>
            {monthName}
          </dt>
          <dd className='tabular mt-1 font-display text-4xl font-bold'>
            {thisMonth}
          </dd>
          <dd className='mt-1 text-sm text-muted-foreground'>
            {diff === 0 ? (
              `Same as ${lastMonthName}`
            ) : diff > 0 ? (
              <>
                <span className='font-semibold text-success'>+{diff}</span> vs{" "}
                {lastMonthName}
              </>
            ) : (
              `${Math.abs(diff)} fewer than ${lastMonthName}`
            )}
          </dd>
        </div>
        <div>
          <dt className='text-sm font-semibold text-muted-foreground'>
            {y} so far
          </dt>
          <dd className='tabular mt-1 font-display text-4xl font-bold'>
            {thisYear}
          </dd>
          <dd className='mt-1 text-sm text-muted-foreground'>workouts</dd>
        </div>
      </dl>

      <figure className='mt-6'>
        <figcaption className='flex items-baseline justify-between text-sm'>
          <span className='font-semibold'>Last 12 weeks</span>
          <span className='text-muted-foreground'>
            avg {avg.toFixed(1)} / week
          </span>
        </figcaption>
        <ol className='mt-3 flex h-28 items-end gap-1.5 border-b pb-px'>
          {weeks.map((w, i) => {
            const current = i === weeks.length - 1;
            return (
              <li key={i} className='flex h-full flex-1 flex-col justify-end'>
                <span
                  className={`block w-full rounded-t-[5px] ${
                    w.count === 0
                      ? "h-1 bg-muted"
                      : current
                        ? "bg-primary"
                        : "bg-primary/45"
                  }`}
                  style={
                    w.count
                      ? { height: `${(w.count / max) * 100}%` }
                      : undefined
                  }
                />
                <span className='sr-only'>
                  {`Week of ${w.start.toLocaleDateString(undefined, { month: "short", day: "numeric" })}: ${w.count} workout${w.count === 1 ? "" : "s"}`}
                </span>
              </li>
            );
          })}
        </ol>
        <div
          className='mt-1.5 flex justify-between text-[11px] text-muted-foreground'
          aria-hidden
        >
          <span>
            {weeks[0].start.toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
            })}
          </span>
          <span>This week</span>
        </div>
      </figure>
    </div>
  );
};

export default Progress;
