import { LoadingMain, Skeleton } from "@/components/skeleton";

/** Shaped like the page (same shell for every role): heading, the login line, the name card and the password card. */
export default function Loading() {
  const field = <Skeleton className="h-11 w-full" />;
  return (
    <LoadingMain className="mx-auto w-full max-w-2xl space-y-6 px-4 pt-6 pb-16">
      <div className="space-y-2">
        <Skeleton className="h-8 w-28 rounded-full" />
        <Skeleton className="h-5 w-64 max-w-full rounded-full" />
      </div>
      <div className="surface space-y-4 p-4 sm:p-6">
        <Skeleton className="h-6 w-20 rounded-full" />
        {field}
        <Skeleton className="h-11 w-28" />
      </div>
      <div className="surface space-y-4 p-4 sm:p-6">
        <Skeleton className="h-6 w-24 rounded-full" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="space-y-1.5">
            <Skeleton className="h-4 w-32 rounded-full" />
            {field}
          </div>
        ))}
        <Skeleton className="h-11 w-36" />
      </div>
    </LoadingMain>
  );
}
