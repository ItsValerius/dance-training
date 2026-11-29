"use client";

import { Menu } from "@base-ui/react/menu";
import { LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import { cn } from "cn";
import { Avatar } from "@/components/avatar";
import { authClient } from "@/lib/auth-client";

const item = "flex min-h-11 cursor-default items-center gap-2 rounded-lg px-2.5 text-base outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground [&_svg]:size-4";

/** Avatar + name; opens Profil / Abmelden. */
export function AccountMenu({ name, image, className, nameClassName }: { name: string; image: string | null; className?: string; nameClassName?: string }) {
  return (
    <Menu.Root>
      <Menu.Trigger aria-label={`Konto von ${name}`} className={cn("flex min-h-11 min-w-0 cursor-pointer items-center gap-2 rounded-full font-semibold text-muted-foreground hover:text-foreground", className)}>
        <Avatar name={name} image={image} />
        <span className={cn("truncate", nameClassName)}>{name}</span>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner sideOffset={4} align="end" className="isolate z-50">
          <Menu.Popup className="min-w-44 origin-(--transform-origin) rounded-xl border bg-popover p-1 text-popover-foreground shadow-[0_2px_6px_hsl(var(--shadow-color)/0.08),0_12px_32px_-8px_hsl(var(--shadow-color)/0.24)] duration-100 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95">
            <Menu.LinkItem render={<Link href="/profil" />} className={item}>
              <UserRound aria-hidden />
              Profil
            </Menu.LinkItem>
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
