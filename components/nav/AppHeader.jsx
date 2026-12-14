"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useTheme } from "next-themes";
import { Check, LogOut, Monitor, Moon, Sun } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { NAV_ITEMS, isActive } from "@/components/nav/navItems";

const THEMES = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "Match my phone", icon: Monitor },
];

const AppHeader = ({ focused }) => {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { theme, setTheme } = useTheme();
  const user = session?.user;

  return (
    <header className='pt-safe sticky top-0 z-30 border-b bg-background/85 backdrop-blur-lg'>
      <div className='mx-auto flex h-14 max-w-2xl items-center justify-between gap-4 px-4'>
        <Link
          href='/dashboard'
          className='flex items-center gap-2 rounded-md font-display text-lg font-bold tracking-tight'
        >
          <Image
            src='/assets/images/logo.svg'
            alt=''
            width={28}
            height={28}
            priority
          />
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
            <DropdownMenuContent align='end' className='w-56'>
              <DropdownMenuLabel className='truncate font-normal text-muted-foreground'>
                {user.email || user.name}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuLabel className='text-xs uppercase tracking-wider text-muted-foreground'>
                Appearance
              </DropdownMenuLabel>
              {THEMES.map(({ value, label, icon: Icon }) => (
                <DropdownMenuItem
                  key={value}
                  onSelect={() => setTheme(value)}
                  className='min-h-11 gap-3'
                >
                  <Icon className='size-4' aria-hidden />
                  <span className='flex-1'>{label}</span>
                  {theme === value && (
                    <Check
                      className='size-4 text-primary'
                      aria-label='Selected'
                    />
                  )}
                </DropdownMenuItem>
              ))}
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
    </header>
  );
};

export default AppHeader;
