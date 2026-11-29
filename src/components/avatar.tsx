import { cn } from "cn";

/** Round profile picture, or the name's initials when there is none. Decorative: the name is always next to it. */
export function Avatar({ name, image, className }: { name: string; image?: string | null; className?: string }) {
  const box = cn("inline-flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-xs font-bold text-muted-foreground", className);
  if (image) {
    // plain img: a data URL, nothing for next/image to optimise
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={image} alt="" className={cn(box, "object-cover")} />;
  }
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");
  return <span aria-hidden className={box}>{initials}</span>;
}
