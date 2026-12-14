"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS, isActive } from "@/components/nav/navItems";

// Bottom navigation for phones. The Log button sits in the middle,
// raised and in the accent color, because it's the thing you came to do.
const TabBar = () => {
  const pathname = usePathname();

  return (
    <nav
      aria-label='Main'
      className='pb-safe fixed inset-x-0 bottom-0 z-30 border-t bg-background/90 backdrop-blur-lg md:hidden'
    >
      <ul className='mx-auto grid max-w-md grid-cols-3 items-end px-6 pt-2'>
        {NAV_ITEMS.map(({ href, label, icon: Icon, primary }) => {
          const active = isActive(pathname, href);
          if (primary) {
            return (
              <li key={href} className='flex justify-center'>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className='-mt-6 flex flex-col items-center gap-1 text-xs font-semibold text-foreground'
                >
                  <span className='flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 transition-transform active:scale-95'>
                    <Icon className='size-7' strokeWidth={2.5} aria-hidden />
                  </span>
                  {label}
                </Link>
              </li>
            );
          }
          return (
            <li key={href} className='flex justify-center'>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-12 min-w-16 flex-col items-center justify-center gap-1 rounded-lg text-xs font-semibold transition-colors ${
                  active
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon
                  className='size-6'
                  strokeWidth={active ? 2.5 : 2}
                  aria-hidden
                />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default TabBar;
