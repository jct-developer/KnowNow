"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import { clsx } from "clsx";

const steps = [
  { img: "roadtoknowledge", title: "Willkommen bei Know Now", text: "Lernzettel finden, lernen, bessere Noten. Ohne Müll, ohne Ablenkung." },
  { img: "research", title: "Alles nach Fach & Thema", text: "Stöbere durch Fächer und Unterthemen oder suche direkt. Alles kostenlos, auch ohne Konto." },
  { img: "documents", title: "Von der Community", text: "Schüler teilen ihre besten Zettel als PDF, Bild oder Text. Gut bewertete Zettel leuchten gelb." },
  { img: "kidaten", title: "Von der KI", text: "Wünsch dir einen Lernzettel. Er kommt in die Warteschlange und ist kurz danach fertig." },
  { img: "markkeypoints", title: "Dein Kollektiv", text: "Speichere Zettel und schreib direkt darauf, mit Stift und Textmarker." },
  { img: "syncdevices", title: "Auf allen Geräten", text: "Wähle aus, welche Zettel in die Cloud sollen, und lerne am PC, Handy oder Tablet weiter." },
  { img: "reviews", title: "Bewerten & helfen", text: "Gib Sternen und Kommentare. So findet jeder sofort die besten Zettel." },
  { img: "post-photo", title: "Werde Teil des Kollektivs", text: "Lade eigene Zettel hoch, sammle XP und steig im Level auf." },
];

export const ONBOARDING_KEY = "kn-onboarded";

export function Onboarding() {
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);

  useEffect(() => {
    if (!localStorage.getItem(ONBOARDING_KEY)) setOpen(true);
    const show = () => {
      setI(0);
      setOpen(true);
    };
    window.addEventListener("show-onboarding", show);
    return () => window.removeEventListener("show-onboarding", show);
  }, []);

  const close = () => {
    localStorage.setItem(ONBOARDING_KEY, "1");
    setOpen(false);
  };

  if (!open) return null;
  const s = steps[i];
  const last = i === steps.length - 1;

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-ink/40 backdrop-blur-sm sm:items-center sm:p-6">
      <div className="flex h-[100dvh] w-full flex-col bg-white px-6 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:h-auto sm:max-w-md sm:rounded-[2rem] sm:p-8">
        <div className="flex items-center gap-1.5">
          {steps.map((_, j) => (
            <button
              key={j}
              aria-label={`Schritt ${j + 1}`}
              onClick={() => setI(j)}
              className={clsx("h-1.5 flex-1 rounded-full transition-colors", j <= i ? "bg-brand-500" : "bg-line")}
            />
          ))}
        </div>
        <div key={i} className="kn-fade flex flex-1 flex-col items-center justify-center py-8 text-center">
          <div className="mb-8 grid aspect-square w-full max-w-[280px] place-items-center rounded-[2rem] bg-brand-50 p-8">
            <img src={`/illustrations/${s.img}.svg`} alt="" className="max-h-full w-full object-contain" />
          </div>
          <h2 className="text-2xl font-black tracking-tight">{s.title}</h2>
          <p className="mt-2 max-w-xs font-semibold text-muted">{s.text}</p>
        </div>
        <div className="flex items-center gap-3">
          {!last && (
            <button className="btn px-4 text-muted" onClick={close}>
              Überspringen
            </button>
          )}
          <button className="btn btn-primary flex-1" onClick={() => (last ? close() : setI(i + 1))}>
            {last ? "Los geht’s" : "Weiter"}
          </button>
        </div>
      </div>
    </div>
  );
}
