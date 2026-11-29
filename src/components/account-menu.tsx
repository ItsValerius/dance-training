"use client";

import { Menu } from "@base-ui/react/menu";
import { LogOut, Monitor, Moon, Sun, UserRound } from "lucide-react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { cn } from "cn";
import { Avatar } from "@/components/avatar";
import { authClient } from "@/lib/auth-client";

const item = "flex min-h-11 cursor-default items-center gap-2 rounded-lg px-2.5 text-base outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground [&_svg]:size-4";

const themes = [
  { value: "system", label: "Wie das Gerät", icon: Monitor },
  { value: "light", label: "Hell", icon: Sun },
  { value: "dark", label: "Dunkel", icon: Moon },
];

/** Initials + name; opens Profil, the theme and Abmelden. */
export function AccountMenu({ name, className, nameClassName }: { name: string; className?: string; nameClassName?: string }) {
  const { theme, setTheme } = useTheme();
  return (
    <Menu.Root>
      <Menu.Trigger aria-label={`Konto von ${name}`} className={cn("flex min-h-11 min-w-0 cursor-pointer items-center gap-2 rounded-full font-semibold text-muted-foreground hover:text-foreground", className)}>
        <Avatar name={name} />
        <span className={cn("truncate", nameClassName)}>{name}</span>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner sideOffset={4} align="end" className="isolate z-50">
          <Menu.Popup className="min-w-44 origin-(--transform-origin) rounded-xl border bg-popover p-1 text-popover-foreground shadow-[0_2px_6px_hsl(var(--shadow-color)/0.08),0_12px_32px_-8px_hsl(var(--shadow-color)/0.24)] duration-100 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95">
            <Menu.LinkItem render={<Link href="/profil" />} closeOnClick className={item}>
              <UserRound aria-hidden />
              Profil
            </Menu.LinkItem>
            <Menu.RadioGroup value={theme} onValueChange={setTheme} aria-label="Design" className="my-1 flex gap-1 border-y py-1">
              {themes.map((t) => (
                <Menu.RadioItem
                  key={t.value}
                  value={t.value}
                  aria-label={t.label}
                  title={t.label}
                  className="flex min-h-11 flex-1 cursor-default items-center justify-center rounded-lg text-muted-foreground outline-hidden select-none data-checked:bg-secondary data-checked:text-secondary-foreground data-highlighted:bg-accent data-highlighted:text-accent-foreground [&_svg]:size-5"
                >
                  <t.icon aria-hidden />
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
            <Menu.Item
              className={item}
              onClick={async () => {
                await authClient.signOut();
                // a real page load, not router.replace: Next keeps visited pages alive in the background, and their
                // state (plan order, folded plans, an open menu) would otherwise carry over to the next person who logs in
                window.location.assign("/anmelden");
              }}
            >
              <LogOut aria-hidden />
              Abmelden
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
