import Link from "next/link";
import { Suspense } from "react";
import { getSession, isTrainer } from "@/lib/auth";
import { AccountMenu } from "./account-menu";
import { ModeToggle } from "./mode-toggle";
import { NavLinks } from "./nav-links";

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
              <AccountMenu name={session.user.name} image={session.user.image ?? null} className="mr-auto" />
              <ModeToggle />
            </>
          }
        />
      </div>
      {/* on phones these live in the menu sheet */}
      <div className="ml-auto flex items-center gap-1 max-md:hidden">
        <ModeToggle />
        <AccountMenu name={session.user.name} image={session.user.image ?? null} className="text-sm" nameClassName="hidden max-w-40 lg:block" />
      </div>
    </>
  );
}
