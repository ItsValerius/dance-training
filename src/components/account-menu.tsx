"use client";

import { Menu } from "@base-ui/react/menu";
import { LogOut, Moon, Sun, SunMoon, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { cn } from "cn";
import { Avatar } from "@/components/avatar";
import { authClient } from "@/lib/auth-client";

const themes = [
  { value: "system", label: "Auto", hint: "Wie das Gerät eingestellt ist", icon: SunMoon },
  { value: "light", label: "Hell", icon: Sun },
  { value: "dark", label: "Dunkel", icon: Moon },
];

async function signOut() {
  await authClient.signOut();
  // a real page load, not router.replace: Next keeps visited pages alive in the background, and their
  // state (plan order, folded plans, an open menu) would otherwise carry over to the next person who logs in
  window.location.assign("/anmelden");
}

// selected = raspberry tint + ring; keyboard highlight = the paler accent, so the two never look alike
const option = "flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg text-xs font-semibold text-muted-foreground outline-hidden select-none [&_svg]:size-5";
const optionChecked = "bg-primary/12 text-primary ring-1 ring-primary/30";
const groupLabel = "px-2.5 pt-1 text-xs font-semibold text-muted-foreground";
const item = "flex min-h-11 cursor-default items-center gap-2 rounded-lg px-2.5 text-base outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground [&_svg]:size-4";

/** From `md` up: initials + name in the bar, opening Profil, the theme and Abmelden. */
export function AccountMenu({ name, className, nameClassName }: { name: string; className?: string; nameClassName?: string }) {
  const { theme, setTheme } = useTheme();
  const onProfile = usePathname() === "/profil";
  return (
    <Menu.Root>
      <Menu.Trigger aria-label={`Konto von ${name}`} className={cn("flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-full font-semibold text-muted-foreground hover:text-foreground", className)}>
        <Avatar name={name} />
        <span className={cn("truncate", nameClassName)}>{name}</span>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner sideOffset={4} align="end" className="isolate z-50">
          <Menu.Popup className="w-56 origin-(--transform-origin) rounded-xl border bg-popover p-1 text-popover-foreground shadow-[0_2px_6px_hsl(var(--shadow-color)/0.08),0_12px_32px_-8px_hsl(var(--shadow-color)/0.24)] duration-100 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95">
            <Menu.LinkItem render={<Link href="/profil" />} closeOnClick aria-current={onProfile ? "page" : undefined} className={cn(item, onProfile && "bg-secondary font-semibold text-secondary-foreground")}>
              <UserRound aria-hidden />
              Profil
            </Menu.LinkItem>
            <Menu.Group className="my-1 border-y py-1">
              <Menu.GroupLabel className={groupLabel}>Design</Menu.GroupLabel>
              <Menu.RadioGroup value={theme ?? "system"} onValueChange={setTheme} className="mt-1 flex gap-1">
                {themes.map((t) => (
                  <Menu.RadioItem
                    key={t.value}
                    value={t.value}
                    title={t.hint}
                    className={cn(option, "data-highlighted:bg-accent data-highlighted:text-accent-foreground data-checked:bg-primary/12 data-checked:text-primary data-checked:ring-1 data-checked:ring-primary/30")}
                  >
                    <t.icon aria-hidden />
                    {t.label}
                  </Menu.RadioItem>
                ))}
              </Menu.RadioGroup>
            </Menu.Group>
            <Menu.Item className={item} onClick={signOut}>
              <LogOut aria-hidden />
              Abmelden
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

const row = "flex min-h-12 w-full items-center gap-3 rounded-xl px-4 text-base font-semibold transition-colors [&_svg]:size-5";

/** Below `md`, inside the menu sheet: the same choices as flat rows, no menu inside the menu. */
export function AccountSheet({ name }: { name: string }) {
  const { theme, setTheme } = useTheme();
  const onProfile = usePathname() === "/profil";
  return (
    <div className="grid w-full gap-1">
      <Link href="/profil" aria-current={onProfile ? "page" : undefined} className={cn(row, "min-h-14", onProfile ? "bg-secondary text-secondary-foreground" : "hover:bg-muted")}>
        <Avatar name={name} />
        <span className="grid min-w-0">
          <span className="truncate">{name}</span>
          <span className="text-sm font-normal text-muted-foreground">Profil</span>
        </span>
      </Link>
      <div role="radiogroup" aria-labelledby="sheet-theme" className="py-1">
        <p id="sheet-theme" className={cn(groupLabel, "px-4")}>Design</p>
        <div className="mt-1 flex gap-1">
          {themes.map((t) => {
            const checked = (theme ?? "system") === t.value;
            return (
              <button
                key={t.value}
                type="button"
                role="radio"
                aria-checked={checked}
                title={t.hint}
                onClick={() => setTheme(t.value)}
                className={cn(option, "cursor-pointer hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring", checked && optionChecked)}
              >
                <t.icon aria-hidden />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>
      <button type="button" onClick={signOut} className={cn(row, "cursor-pointer hover:bg-muted")}>
        <LogOut aria-hidden />
        Abmelden
      </button>
    </div>
  );
}
