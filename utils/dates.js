// Date helpers. Everything works in the phone's local time, because a
// workout logged at 9pm on Monday belongs to Monday, not to Tuesday in UTC.

const pad = (n) => String(n).padStart(2, "0");

// yyyy-mm-dd for <input type="date"> and URLs
export const toDateInput = (d) => {
  const date = new Date(d);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

// Noon local time, so the day doesn't shift across time zones
export const fromDateInput = (s) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
};

export const startOfDay = (d) => {
  const date = new Date(d);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
};

export const addDays = (d, n) => {
  const date = startOfDay(d);
  date.setDate(date.getDate() + n);
  return date;
};

export const sameDay = (a, b) => toDateInput(a) === toDateInput(b);

// Weeks start on Monday
export const startOfWeek = (d) => {
  const date = startOfDay(d);
  return addDays(date, -((date.getDay() + 6) % 7));
};

// "Today", "Yesterday", "Tomorrow", or "Tue, Dec 9"
export const relativeDay = (d, now = new Date()) => {
  const diff = Math.round((startOfDay(d) - startOfDay(now)) / 86400000);
  if (diff === 0) return "Today";
  if (diff === -1) return "Yesterday";
  if (diff === 1) return "Tomorrow";
  const sameYear = new Date(d).getFullYear() === now.getFullYear();
  return new Date(d).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    ...(sameYear ? {} : { year: "numeric" }),
  });
};

export const shortDate = (d) =>
  new Date(d).toLocaleDateString(undefined, { month: "short", day: "numeric" });

// "5:30 PM" from a "17:30" time input value
export const formatClock = (hhmm) => {
  if (!hhmm || !/^\d{1,2}:\d{2}$/.test(hhmm)) return hhmm || "";
  const [h, m] = hhmm.split(":").map(Number);
  return new Date(2000, 0, 1, h, m).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
};
