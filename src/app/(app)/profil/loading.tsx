import { LoadingMain, Skeleton } from "@/components/skeleton";

/** Heading and the four section cards; their contents depend on the person. */
export default function Loading() {
  return (
    <LoadingMain className="mx-auto w-full max-w-2xl space-y-6 px-4 pt-6 pb-16">
      <Skeleton className="h-8 w-32 rounded-full" />
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="surface space-y-4 p-4 sm:p-6">
          <Skeleton className="h-6 w-24 rounded-full" />
          <Skeleton className="h-11 w-full" />
        </div>
      ))}
    </LoadingMain>
  );
}
