import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { Wedding } from '@/types/wedding';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

interface WeddingContextValue {
  weddingId: string;
  wedding: Wedding;
  setWedding: (w: Wedding) => void;
  isLoading: boolean;
}

const WeddingContext = createContext<WeddingContextValue | null>(null);

const emptyWedding: Wedding = {
  id: '',
  slug: '',
  brideName: '',
  groomName: '',
  weddingDate: new Date(Date.now() + 180 * 86400000).toISOString().split('T')[0],
  venue: '',
  cocktailTime: '',
  ceremonyTime: '',
  dinnerTime: '',
  expectedGuests: 0,
  hashtag: '',
  menuOptions: [],
  engagementDate: new Date(Date.now() - 365 * 86400000).toISOString().split('T')[0],
};

export function WeddingProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const [wedding, setWeddingState] = useState<Wedding>(emptyWedding);
  const [isLoading, setIsLoading] = useState(true);

  const loadWedding = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from('weddings')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      console.error('Error loading wedding:', error);
      setIsLoading(false);
      return;
    }

    if (data) {
      setWeddingState({
        id: data.id,
        slug: data.slug ?? '',
        brideName: data.bride_name ?? '',
        groomName: data.groom_name ?? '',
        weddingDate: data.wedding_date ?? emptyWedding.weddingDate,
        venue: data.venue ?? '',
        cocktailTime: data.cocktail_time ?? '',
        ceremonyTime: data.ceremony_time ?? '',
        dinnerTime: data.dinner_time ?? '',
        expectedGuests: data.expected_guests ?? 0,
        hashtag: data.hashtag ?? '',
        menuOptions: data.menu_options ?? [],
        engagementDate: data.engagement_date ?? emptyWedding.engagementDate,
      });
    } else {
      // Create a new wedding for this user
      const slug = userId.slice(0, 8);
      const { data: newWedding, error: insertError } = await supabase
        .from('weddings')
        .insert({
          user_id: userId,
          bride_name: '',
          groom_name: '',
          wedding_date: emptyWedding.weddingDate,
          venue: '',
          cocktail_time: '',
          ceremony_time: '',
          dinner_time: '',
          expected_guests: 0,
          hashtag: '',
          menu_options: [],
          engagement_date: emptyWedding.engagementDate,
          slug,
        })
        .select()
        .single();

      if (insertError) {
        console.error('Error creating wedding:', insertError);
      } else if (newWedding) {
        setWeddingState({
          id: newWedding.id,
          slug: newWedding.slug ?? '',
          brideName: '',
          groomName: '',
          weddingDate: newWedding.wedding_date ?? emptyWedding.weddingDate,
          venue: '',
          cocktailTime: '',
          ceremonyTime: '',
          dinnerTime: '',
          expectedGuests: 0,
          hashtag: '',
          menuOptions: [],
          engagementDate: newWedding.engagement_date ?? emptyWedding.engagementDate,
        });
      }
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (isAuthenticated && user) {
      setIsLoading(true);
      loadWedding(user.id);
    } else {
      setWeddingState(emptyWedding);
      setIsLoading(false);
    }
  }, [isAuthenticated, user, loadWedding]);

  const setWedding = useCallback((w: Wedding) => {
    setWeddingState(w);
    if (user) {
      supabase
        .from('weddings')
        .update({
          bride_name: w.brideName,
          groom_name: w.groomName,
          wedding_date: w.weddingDate,
          venue: w.venue,
          cocktail_time: w.cocktailTime,
          ceremony_time: w.ceremonyTime,
          dinner_time: w.dinnerTime,
          expected_guests: w.expectedGuests,
          hashtag: w.hashtag,
          menu_options: w.menuOptions,
          engagement_date: w.engagementDate,
        })
        .eq('id', w.id)
        .then(({ error }) => {
          if (error) console.error('Error saving wedding:', error);
        });
    }
  }, [user]);

  return (
    <WeddingContext.Provider value={{ weddingId: wedding.id, wedding, setWedding, isLoading }}>
      {children}
    </WeddingContext.Provider>
  );
}

export function useWedding() {
  const ctx = useContext(WeddingContext);
  if (!ctx) throw new Error('useWedding must be used within WeddingProvider');
  return ctx;
}
