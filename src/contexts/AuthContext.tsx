import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User } from '@/types/user';
import { supabase } from '@/lib/supabase';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  signUp: (email: string, password: string, name: string, brideName: string, groomName: string, weddingDate: string) => Promise<{ error: string | null }>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  login: (email: string) => Promise<{ error: string | null }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email ?? '',
          name: (session.user.user_metadata?.name as string) ?? '',
          avatar: null,
          brideName: (session.user.user_metadata?.brideName as string) ?? undefined,
          groomName: (session.user.user_metadata?.groomName as string) ?? undefined,
          weddingDate: (session.user.user_metadata?.weddingDate as string) ?? undefined,
        });
      }
      setIsLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      (async () => {
        if (session?.user) {
          setUser({
            id: session.user.id,
            email: session.user.email ?? '',
            name: (session.user.user_metadata?.name as string) ?? '',
            avatar: null,
            brideName: (session.user.user_metadata?.brideName as string) ?? undefined,
            groomName: (session.user.user_metadata?.groomName as string) ?? undefined,
            weddingDate: (session.user.user_metadata?.weddingDate as string) ?? undefined,
          });
        } else {
          setUser(null);
        }
        setIsLoading(false);
      })();
    });

    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (email: string, password: string, name: string, brideName: string, groomName: string, weddingDate: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name, brideName, groomName, weddingDate } },
    });
    if (error) return { error: error.message };
    if (data.user) {
      setUser({
        id: data.user.id,
        email: data.user.email ?? email,
        name,
        avatar: null,
        brideName,
        groomName,
        weddingDate,
      });
    }
    return { error: null };
  };

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };
    if (data.user) {
      setUser({
        id: data.user.id,
        email: data.user.email ?? email,
        name: (data.user.user_metadata?.name as string) ?? '',
        avatar: null,
        brideName: (data.user.user_metadata?.brideName as string) ?? undefined,
        groomName: (data.user.user_metadata?.groomName as string) ?? undefined,
        weddingDate: (data.user.user_metadata?.weddingDate as string) ?? undefined,
      });
    }
    return { error: null };
  };

  // Alias for compatibility — demo login without password
  const login = (email: string) => signIn(email, 'demo1234');

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, signUp, signIn, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
