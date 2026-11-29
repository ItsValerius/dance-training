import Link from "next/link";
import { Suspense } from "react";
import { getSession, isTrainer } from "@/lib/auth";
import { Avatar } from "./avatar";
import { ModeToggle } from "./mode-toggle";
import { NavLinks } from "./nav-links";
import { SignOutButton } from "./sign-out-button";

/** Bar and wordmark are static (in the prerendered shell); only the session-dependent parts stream in. */
export function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b bg-card">
      <nav className="mx-auto flex max-w-5xl items-center gap-x-2 px-4 md:gap-x-4 md:py-2">
        {/* "/" sends trainers on to their plans */}
        <Link href="/" className="flex h-14 items-center text-lg font-extrabold tracking-tight text-primary md:h-12">
          Tanztraining
        </Link>
        <Suspense>
          <NavSession />
        </Suspense>
      </nav>
    </header>
  );
}

async function NavSession() {
  const session = await getSession();
  if (!session) return null;
  return (
    <>
      {/* below md: menu button at the right edge; md+: tabs after the logo (4 trainer tabs need the room) */}
      <div className="flex items-center max-md:order-last max-md:ml-auto">
        <NavLinks
          role={isTrainer(session.user) ? "trainer" : "student"}
          account={
            <>
              <Link href="/profil" className="mr-auto flex min-h-11 min-w-0 items-center gap-2 font-semibold text-muted-foreground hover:text-foreground">
                <Avatar name={session.user.name} image={session.user.image} />
                <span className="truncate">{session.user.name}</span>
              </Link>
              <ModeToggle />
              <SignOutButton />
            </>
          }
        />
      </div>
      {/* on phones these live in the menu sheet */}
      <div className="ml-auto flex items-center gap-1 max-md:hidden">
        <Link href="/profil" aria-label="Profil" className="mr-1 flex min-h-11 items-center gap-2 rounded-full text-sm font-semibold text-muted-foreground hover:text-foreground">
          <Avatar name={session.user.name} image={session.user.image} />
          <span className="hidden max-w-40 truncate lg:block">{session.user.name}</span>
        </Link>
        <ModeToggle />
        <SignOutButton />
      </div>
    </>
  );
}
