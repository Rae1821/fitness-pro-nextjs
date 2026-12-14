"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useTheme } from "next-themes";
import { Check, LogOut, Moon, Sun } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { NAV_ITEMS, isActive } from "@/components/nav/navItems";
import {
  ACCENTS,
  DEFAULT_ACCENT,
  applyAccent,
  currentAccent,
} from "@/components/accent";
import Logo from "@/components/Logo";

const THEMES = [
  { value: "dark", label: "Dark" },
  { value: "light", label: "Light" },
  { value: "system", label: "Match my phone" },
];

const AppHeader = ({ focused }) => {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [accent, setAccent] = useState(DEFAULT_ACCENT);
  const [mounted, setMounted] = useState(false);
  const user = session?.user;

  // Theme and color live on the device, so read them after mount
  useEffect(() => {
    setMounted(true);
    setAccent(currentAccent());
  }, []);

  const isDark = mounted ? resolvedTheme === "dark" : true;

  const pickAccent = (value) => {
    applyAccent(value);
    setAccent(value);
  };

  return (
    <header className='pt-safe sticky top-0 z-30 border-b bg-background/85 backdrop-blur-lg'>
      <div className='mx-auto flex h-14 max-w-2xl items-center justify-between gap-4 px-4'>
        <Link
          href='/dashboard'
          className='flex items-center gap-2 rounded-md font-display text-lg font-bold tracking-tight'
        >
          <Logo />
          Fitness Pro
        </Link>

        {!focused && (
          <nav aria-label='Main' className='hidden md:block'>
            <ul className='flex items-center gap-1'>
              {NAV_ITEMS.map(({ href, label }) => {
                const active = isActive(pathname, href);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={active ? "page" : undefined}
                      className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                        active
                          ? "bg-primary-soft text-primary-soft-foreground"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      }`}
                    >
                      {label === "Log" ? "Log workout" : label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}

        <div className='flex items-center gap-1'>
          <button
            type='button'
            onClick={() => setTheme(isDark ? "light" : "dark")}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className='flex size-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground'
          >
            {isDark ? (
              <Sun className='size-5' aria-hidden />
            ) : (
              <Moon className='size-5' aria-hidden />
            )}
          </button>

          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger
                className='rounded-full'
                aria-label='Account and settings'
              >
                <Avatar className='size-9'>
                  <AvatarImage src={user.image} alt='' />
                  <AvatarFallback className='bg-primary-soft font-semibold text-primary-soft-foreground'>
                    {user.name?.charAt(0) || "U"}
                  </AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end' className='w-60'>
                <DropdownMenuLabel className='truncate font-normal text-muted-foreground'>
                  {user.email || user.name}
                </DropdownMenuLabel>

                <DropdownMenuSeparator />
                <DropdownMenuLabel className='text-xs uppercase tracking-wider text-muted-foreground'>
                  Color
                </DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  value={accent}
                  onValueChange={pickAccent}
                >
                  {ACCENTS.map((a) => (
                    <DropdownMenuRadioItem
                      key={a.value}
                      value={a.value}
                      onSelect={(e) => e.preventDefault()}
                      className='min-h-11 gap-3 pl-3 [&>span:first-child]:hidden'
                    >
                      <span
                        aria-hidden
                        className='size-5 shrink-0 rounded-full ring-1 ring-inset ring-black/10'
                        style={{ background: a.swatch }}
                      />
                      <span className='flex-1'>{a.label}</span>
                      {accent === a.value && (
                        <Check className='size-4 text-primary' aria-hidden />
                      )}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>

                <DropdownMenuSeparator />
                <DropdownMenuLabel className='text-xs uppercase tracking-wider text-muted-foreground'>
                  Theme
                </DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  value={mounted ? theme : "dark"}
                  onValueChange={setTheme}
                >
                  {THEMES.map((t) => (
                    <DropdownMenuRadioItem
                      key={t.value}
                      value={t.value}
                      className='min-h-11 gap-3 pl-3 [&>span:first-child]:hidden'
                    >
                      <span className='flex-1'>{t.label}</span>
                      {mounted && theme === t.value && (
                        <Check className='size-4 text-primary' aria-hidden />
                      )}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>

                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={() => signOut({ callbackUrl: "/" })}
                  className='min-h-11 gap-3'
                >
                  <LogOut className='size-4' aria-hidden />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </header>
  );
};

export default AppHeader;
