import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

const AuthContext = createContext<{ user: User | null; loading: boolean }>({ user: null, loading: true });

export function AuthSessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const queryClient = useQueryClient();

  useEffect(() => {
    let active = true;
    let revision = 0;
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      revision++;
      setUser(session?.user ?? null);
      setLoading(false);

      if (!["SIGNED_IN", "SIGNED_OUT", "USER_UPDATED"].includes(event)) return;

      // Defer queries outside the auth callback's internal lock.
      queueMicrotask(() => {
        if (!active) return;
        if (event === "SIGNED_OUT") queryClient.clear();
        else void queryClient.invalidateQueries();
        void router.invalidate();
      });
    });

    const initialRevision = revision;
    void supabase.auth.getUser()
      .then(({ data: result }) => {
        if (!active || revision !== initialRevision) return;
        setUser(result.user);
        setLoading(false);
      })
      .catch((error: unknown) => {
        if (!active || revision !== initialRevision) return;
        console.error("[Auth] Initial session lookup failed", error);
        setUser(null);
        setLoading(false);
      });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [router, queryClient]);

  return <AuthContext.Provider value={{ user, loading }}>{children}</AuthContext.Provider>;
}

export const useAuthSession = () => useContext(AuthContext);
