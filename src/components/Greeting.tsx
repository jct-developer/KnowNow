"use client";
import Link from "next/link";
import { useAuth } from "./AuthProvider";
import { Avatar } from "./Avatar";

export function Greeting() {
  const { profile, loading } = useAuth();
  const h = new Date().getHours();
  const hello = h < 11 ? "Guten Morgen" : h < 18 ? "Hallo" : "Guten Abend";
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="font-bold text-muted">{hello}{profile ? `, ${profile.username}` : ""} 👋</p>
        <h1 className="text-[28px] font-black leading-tight tracking-tight md:text-4xl">Was lernst du heute?</h1>
      </div>
      {!loading &&
        (profile ? (
          <Link href="/profil" className="md:hidden">
            <Avatar n={profile.avatar} size={48} />
          </Link>
        ) : (
          <Link href="/login" className="btn btn-ghost btn-sm shrink-0">
            Anmelden
          </Link>
        ))}
    </div>
  );
}
