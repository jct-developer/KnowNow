export function Legal({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <article className="mx-auto max-w-2xl">
      <h1 className="text-3xl font-black tracking-tight">{title}</h1>
      <p className="mb-6 mt-1 text-sm font-bold text-muted">Stand: {updated}</p>
      <div className="card prose-note space-y-1 p-6 md:p-8 [&_h2]:text-ink">{children}</div>
    </article>
  );
}

/** Betreiberangaben – vor Veröffentlichung ausfüllen */
export const OPERATOR = {
  name: "[Vor- und Nachname]",
  street: "[Straße Hausnummer]",
  city: "[PLZ Ort]",
  email: "[kontakt@deine-domain.de]",
};
