"use client";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { clsx } from "clsx";
import type { Subject } from "@/lib/types";
import { GRADES, gradeLabel } from "@/lib/constants";

export function Filters({ subjects, showSubject = true }: { subjects: Subject[]; showSubject?: boolean }) {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();

  const setParam = (key: string, value: string | null) => {
    const p = new URLSearchParams(params.toString());
    if (value) p.set(key, value);
    else p.delete(key);
    router.replace(`${path}?${p.toString()}`, { scroll: false });
  };

  const sort = params.get("sort") ?? "new";

  return (
    <div className="mb-6 flex flex-wrap items-center gap-2">
      <div className="flex rounded-full border-2 border-line bg-white p-1">
        {[
          ["new", "Neu"],
          ["top", "Top bewertet"],
        ].map(([v, l]) => (
          <button
            key={v}
            onClick={() => setParam("sort", v === "new" ? null : v)}
            className={clsx("rounded-full px-3.5 py-1 text-sm font-extrabold transition", sort === v ? "bg-brand-500 text-white" : "text-muted")}
          >
            {l}
          </button>
        ))}
      </div>
      {showSubject && (
        <select
          className="chip appearance-none pr-4"
          value={params.get("fach") ?? ""}
          onChange={(e) => setParam("fach", e.target.value || null)}
          aria-label="Fach"
        >
          <option value="">Alle Fächer</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.slug}>
              {s.emoji} {s.name}
            </option>
          ))}
        </select>
      )}
      <select
        className="chip appearance-none pr-4"
        value={params.get("stufe") ?? ""}
        onChange={(e) => setParam("stufe", e.target.value || null)}
        aria-label="Klassenstufe"
      >
        <option value="">Alle Stufen</option>
        {GRADES.map((g) => (
          <option key={g} value={g}>
            {gradeLabel(g)}
          </option>
        ))}
      </select>
    </div>
  );
}
