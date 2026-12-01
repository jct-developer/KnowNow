"use client";
import { Star } from "lucide-react";
import { clsx } from "clsx";

export function Stars({ value, size = 16, onChange }: { value: number; size?: number; onChange?: (v: number) => void }) {
  return (
    <span className="inline-flex items-center gap-0.5" role={onChange ? "radiogroup" : undefined}>
      {[1, 2, 3, 4, 5].map((i) => {
        const filled = value >= i - 0.25;
        const Comp = onChange ? "button" : "span";
        return (
          <Comp
            key={i}
            type={onChange ? "button" : undefined}
            aria-label={onChange ? `${i} Sterne` : undefined}
            onClick={onChange ? () => onChange(value === i ? i - 1 : i) : undefined}
            className={clsx(onChange && "p-0.5 transition hover:scale-110")}
          >
            <Star
              width={size}
              height={size}
              className={clsx(filled ? "fill-sun text-sun" : "fill-line text-line")}
              strokeWidth={1.5}
            />
          </Comp>
        );
      })}
    </span>
  );
}
