import { CalendarDays, Home, Plus } from "lucide-react";

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Today", icon: Home },
  { href: "/create-workout", label: "Log", icon: Plus, primary: true },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
];

export const isActive = (pathname, href) =>
  pathname === href || pathname.startsWith(`${href}/`);
