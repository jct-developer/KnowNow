"use client";
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { clsx } from "clsx";
import { supabaseBrowser, supabaseConfigured } from "@/lib/supabase/client";
import { Avatar } from "@/components/Avatar";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup" | "reset">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [avatar, setAvatar] = useState(1);
  const [age, setAge] = useState(false);
  const [terms, setTerms] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabaseConfigured) return setMsg({ ok: false, text: "Die Datenbank ist noch nicht verbunden." });
    setBusy(true);
    setMsg(null);
    const sb = supabaseBrowser();
    const redirect = `${location.origin}/auth/callback`;
    if (mode === "login") {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) setMsg({ ok: false, text: "E-Mail oder Passwort falsch." });
      else {
        router.push("/");
        router.refresh();
      }
    } else if (mode === "signup") {
      const { error } = await sb.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: redirect, data: { username: username.trim(), avatar } },
      });
      setMsg(error ? { ok: false, text: error.message } : { ok: true, text: "Fast geschafft! Bestätige deine E-Mail über den Link, den wir dir geschickt haben." });
    } else {
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${redirect}?next=/profil` });
      setMsg(error ? { ok: false, text: error.message } : { ok: true, text: "Wenn es ein Konto gibt, bekommst du gleich eine E-Mail." });
    }
    setBusy(false);
  };

  const signupValid = username.trim().length >= 3 && password.length >= 8 && age && terms;

  return (
    <div className="mx-auto max-w-md py-4">
      <div className="mb-6 text-center">
        <img src={mode === "signup" ? "/illustrations/protection.svg" : "/illustrations/bookworm.svg"} alt="" className="mx-auto mb-5 h-32" />
        <h1 className="text-3xl font-black tracking-tight">
          {mode === "login" ? "Willkommen zurück" : mode === "signup" ? "Werde Teil des Kollektivs" : "Passwort vergessen"}
        </h1>
        <p className="mt-1 font-semibold text-muted">
          {mode === "signup" ? "Zettel teilen, KI-Zettel wünschen, XP sammeln." : mode === "login" ? "Melde dich an, um weiterzulernen." : "Wir schicken dir einen Link."}
        </p>
      </div>

      <form onSubmit={submit} className="card space-y-4 p-5">
        {mode === "signup" && (
          <>
            <div>
              <span className="label">Wähle deinen Avatar</span>
              <div className="grid grid-cols-4 gap-2">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <button
                    type="button"
                    key={n}
                    onClick={() => setAvatar(n)}
                    className={clsx("grid place-items-center rounded-2xl border-2 p-2 transition", avatar === n ? "border-brand-500 bg-brand-50" : "border-line")}
                    aria-label={`Avatar ${n}`}
                  >
                    <Avatar n={n} size={52} />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label" htmlFor="u">Benutzername</label>
              <input id="u" className="input" value={username} onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_.-]/g, ""))} maxLength={20} placeholder="z. B. mathe_mia" />
              <p className="mt-1 text-xs font-semibold text-muted">Öffentlich sichtbar. Bitte nicht deinen echten Namen.</p>
            </div>
          </>
        )}
        <div>
          <label className="label" htmlFor="e">E-Mail</label>
          <input id="e" className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        {mode !== "reset" && (
          <div>
            <label className="label" htmlFor="p">Passwort</label>
            <input
              id="p"
              className="input"
              type="password"
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={mode === "signup" ? 8 : undefined}
              required
            />
          </div>
        )}
        {mode === "signup" && (
          <div className="space-y-2.5 text-sm font-semibold">
            <label className="flex gap-2.5">
              <input type="checkbox" className="mt-0.5 h-5 w-5 accent-brand-500" checked={age} onChange={(e) => setAge(e.target.checked)} />
              <span>Ich bin mindestens 16 Jahre alt oder meine Eltern sind mit der Anmeldung einverstanden.</span>
            </label>
            <label className="flex gap-2.5">
              <input type="checkbox" className="mt-0.5 h-5 w-5 accent-brand-500" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
              <span>
                Ich akzeptiere die <Link href="/nutzungsbedingungen" className="text-brand-600 underline">Nutzungsbedingungen</Link> und habe die{" "}
                <Link href="/datenschutz" className="text-brand-600 underline">Datenschutzerklärung</Link> gelesen.
              </span>
            </label>
          </div>
        )}

        {msg && <p className={clsx("rounded-xl px-3 py-2 text-sm font-bold", msg.ok ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600")}>{msg.text}</p>}

        <button className="btn btn-primary w-full" disabled={busy || (mode === "signup" && !signupValid)}>
          {mode === "login" ? "Anmelden" : mode === "signup" ? "Konto erstellen" : "Link senden"}
        </button>
      </form>

      <div className="mt-5 space-y-2 text-center text-sm font-bold text-muted">
        {mode === "login" ? (
          <>
            <p>
              Neu hier?{" "}
              <button className="text-brand-600" onClick={() => setMode("signup")}>Konto erstellen</button>
            </p>
            <button onClick={() => setMode("reset")}>Passwort vergessen?</button>
          </>
        ) : (
          <button className="text-brand-600" onClick={() => setMode("login")}>Ich habe schon ein Konto</button>
        )}
      </div>
    </div>
  );
}
