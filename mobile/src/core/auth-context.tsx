import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "./supabase";

export type NexusRole = "admin" | "user" | null;

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  role: NexusRole;
  loading: boolean;
  refreshRole: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<boolean>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<NexusRole>(null);
  const [loading, setLoading] = useState(true);
  const roleRequestId = useRef(0);

  const loadRole = useCallback(async (userId?: string) => {
    const requestId = ++roleRequestId.current;
    if (!userId) {
      setRole(null);
      return;
    }
    const { data, error } = await supabase
      .from("nexus_user_roles")
      .select("role")
      .eq("user_id", userId)
      .maybeSingle();
    // Ignore stale responses when accounts change quickly. Missing schema,
    // missing rows, and query failures must never grant privileges.
    if (requestId === roleRequestId.current) {
      setRole(!error && (data?.role === "admin" || data?.role === "user") ? data.role : "user");
    }
  }, []);

  const refreshRole = useCallback(async () => {
    await loadRole(session?.user.id);
  }, [loadRole, session?.user.id]);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      await loadRole(data.session?.user.id);
      if (mounted) setLoading(false);
    }).catch(() => {
      if (mounted) setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setRole(null);
      // Defer the profile request until after the auth callback completes.
      Promise.resolve().then(() => loadRole(nextSession?.user.id));
    });
    return () => {
      mounted = false;
      roleRequestId.current += 1;
      listener.subscription.unsubscribe();
    };
  }, [loadRole]);

  const value = useMemo<AuthContextValue>(() => ({
    session,
    user: session?.user ?? null,
    role,
    loading,
    refreshRole,
    signIn: async (email, password) => {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw error;
    },
    signUp: async (email, password) => {
      const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
      if (error) throw error;
      return !data.session;
    },
    signOut: async () => {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    },
  }), [session, role, loading, refreshRole]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useNexusAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useNexusAuth precisa estar dentro de AuthProvider.");
  return value;
}
