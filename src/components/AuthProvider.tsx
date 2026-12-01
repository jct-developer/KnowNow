"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabaseBrowser, supabaseConfigured } from "@/lib/supabase/client";
import type { Profile } from "@/lib/types";

type Ctx = { user: User | null; profile: Profile | null; loading: boolean; refresh: () => Promise<void> };
const AuthCtx = createContext<Ctx>({ user: null, profile: null, loading: true, refresh: async () => {} });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (u: User | null) => {
    setUser(u);
    if (u) {
      const { data } = await supabaseBrowser().from("profiles").select("*").eq("id", u.id).maybeSingle();
      setProfile(data as Profile | null);
    } else setProfile(null);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!supabaseConfigured) return setLoading(false);
    const sb = supabaseBrowser();
    sb.auth.getUser().then(({ data }) => load(data.user));
    const { data: sub } = sb.auth.onAuthStateChange((_e, session) => load(session?.user ?? null));
    return () => sub.subscription.unsubscribe();
  }, [load]);

  const refresh = useCallback(async () => {
    if (!supabaseConfigured) return;
    const { data } = await supabaseBrowser().auth.getUser();
    await load(data.user);
  }, [load]);

  return <AuthCtx.Provider value={{ user, profile, loading, refresh }}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);
