"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import { Bookmark, Compass, Plus, Sparkles, User, Users } from "lucide-react";
import { useAuth } from "./AuthProvider";
import { Avatar } from "./Avatar";

const tabs = [
  { href: "/", label: "Entdecken", icon: Compass },
  { href: "/community", label: "Community", icon: Users },
  { href: "/ki", label: "KI", icon: Sparkles },
  { href: "/kollektiv", label: "Kollektiv", icon: Bookmark },
  { href: "/profil", label: "Profil", icon: User },
];

function isActive(path: string, href: string) {
  return href === "/" ? path === "/" || path.startsWith("/fach") : path.startsWith(href);
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { profile } = useAuth();
  return (
    <div className="min-h-dvh md:pl-64">
      <aside className="no-print fixed inset-y-0 left-0 hidden w-64 flex-col border-r-2 border-line bg-white px-4 py-6 md:flex">
        <Link href="/" className="mb-8 flex items-center gap-3 px-2">
          <img src="/brand/logo.svg" alt="" className="h-10 w-10" />
          <div className="leading-tight">
            <div className="text-lg font-black">Know Now</div>
            <div className="text-[11px] font-bold text-muted">Deutsches Lernkollektiv</div>
          </div>
        </Link>
        <nav className="flex flex-col gap-1">
          {tabs.map((t) => {
            const active = isActive(path, t.href);
            return (
              <Link
                key={t.href}
                href={t.href}
                className={clsx(
                  "flex items-center gap-3 rounded-2xl border-2 px-4 py-3 font-extrabold transition",
                  active ? "border-brand-200 bg-brand-50 text-brand-600" : "border-transparent text-muted hover:bg-canvas"
                )}
              >
                <t.icon className="h-5 w-5" strokeWidth={2.5} />
                {t.label}
              </Link>
            );
          })}
        </nav>
        <Link href="/hochladen" className="btn btn-primary mt-6">
          <Plus className="h-5 w-5" strokeWidth={3} /> Hochladen
        </Link>
        <div className="mt-auto space-y-3">
          {profile && (
            <Link href="/profil" className="flex items-center gap-3 rounded-2xl p-2 hover:bg-canvas">
              <Avatar n={profile.avatar} size={36} />
              <div className="min-w-0 text-sm">
                <div className="truncate font-extrabold">{profile.username}</div>
                <div className="font-bold text-brand-500">{profile.xp} XP</div>
              </div>
            </Link>
          )}
          <div className="flex flex-wrap gap-x-3 gap-y-1 px-2 text-xs font-bold text-muted">
            <Link href="/impressum">Impressum</Link>
            <Link href="/datenschutz">Datenschutz</Link>
            <Link href="/nutzungsbedingungen">Nutzung</Link>
          </div>
        </div>
      </aside>

      <main className="pb-nav mx-auto w-full max-w-5xl px-4 pt-[max(1.25rem,env(safe-area-inset-top))] md:px-8 md:pt-8">
        {children}
      </main>

      <nav className="no-print glass fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 rounded-[1.75rem] border border-white/70 shadow-[0_8px_30px_-10px_rgba(22,35,61,0.25)] md:hidden">
        <div className="flex items-stretch justify-around px-1 py-1.5">
          {tabs.map((t) => {
            const active = isActive(path, t.href);
            return (
              <Link
                key={t.href}
                href={t.href}
                className={clsx(
                  "flex min-w-14 flex-col items-center gap-0.5 rounded-2xl px-2 py-1.5 text-[10.5px] font-extrabold transition",
                  active ? "bg-brand-500/10 text-brand-600" : "text-muted"
                )}
              >
                <t.icon className="h-[22px] w-[22px]" strokeWidth={active ? 2.75 : 2.25} />
                {t.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <header className="mb-6 flex items-end justify-between gap-4">
      <div>
        <h1 className="text-[28px] font-black leading-tight tracking-tight md:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 font-semibold text-muted">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}
