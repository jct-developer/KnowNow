import { clsx } from "clsx";

export function Avatar({ n = 1, size = 40, className }: { n?: number; size?: number; className?: string }) {
  return (
    <span
      className={clsx("inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-50 ring-2 ring-white", className)}
      style={{ width: size, height: size }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/avatars/avatar${n}.svg`} alt="" className="h-[88%] w-[88%] object-contain" />
    </span>
  );
}
