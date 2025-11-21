import { useState, useEffect, useCallback } from "react";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { db } from "@/firebase";
import { useAuth } from "@/context/AuthContext";

export interface SearchHistoryItem {
  id: string;
  query: string;
  lat: number;
  lon: number;
  name: string;
  country: string;
  state?: string;
  searchedAt: number;
}

// Utility function to remove undefined values from objects
function removeUndefined<T extends Record<string, any>>(obj: T): Partial<T> {
  const cleaned: any = {};
  Object.keys(obj).forEach((key) => {
    if (obj[key] !== undefined) {
      cleaned[key] = obj[key];
    }
  });
  return cleaned;
}

export function useSearchHistory() {
  const { user } = useAuth();
  const [history, setHistory] = useState<SearchHistoryItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      setHistory([]);
      return;
    }
    
    const loadHistory = async () => {
      setLoading(true);
      try {
        const ref = doc(db, 'users', user.uid, 'data', 'searchHistory');
        const snap = await getDoc(ref);
        setHistory(snap.exists() ? snap.data().list || [] : []);
      } catch (error) {
        console.error('Failed to load search history:', error);
        setHistory([]);
      } finally {
        setLoading(false);
      }
    };
    
    loadHistory();
  }, [user]);

  const addToHistory = useCallback((search: Omit<SearchHistoryItem, "id" | "searchedAt">) => {
    if (!user) return;
    
    // Validate required fields (query can be empty for favorites/history selections)
    if (!search.name || search.lat === undefined || search.lon === undefined || !search.country) {
      console.warn('Invalid search data, skipping history update', search);
      return;
    }
    
    const newSearch: SearchHistoryItem = {
      id: `${search.lat}-${search.lon}-${Date.now()}`,
      query: search.query || search.name, // Use name as fallback if query is empty
      lat: search.lat,
      lon: search.lon,
      name: search.name,
      country: search.country,
      searchedAt: Date.now(),
      ...(search.state && { state: search.state }), // Only add state if it exists
    };
    
    // Update local state immediately (optimistic update)
    setHistory(prev => {
      const filtered = prev.filter(item => !(item.lat === search.lat && item.lon === search.lon));
      return [newSearch, ...filtered].slice(0, 10);
    });
    
    // Fire and forget - update personal search history in background
    (async () => {
      try {
        const ref = doc(db, 'users', user.uid, 'data', 'searchHistory');
        const snapshot = await getDoc(ref);
        const current = snapshot.exists() && snapshot.data().list ? snapshot.data().list : [];
        // Remove duplicates and only store last 10
        const filtered = current.filter((item: SearchHistoryItem) => !(item.lat === search.lat && item.lon === search.lon));
        const newHistory = [newSearch, ...filtered].slice(0, 10);
        await setDoc(ref, { list: newHistory }, { merge: true });
      } catch (error) {
        console.error('Failed to update personal search history:', error);
      }
    })();
    
    // Fire and forget - update analytics in background
    (async () => {
      try {
        const userRef = doc(db, 'users', user.uid);
        const userSnapshot = await getDoc(userRef);
        const userData = userSnapshot.exists() ? userSnapshot.data() : {};
        const searchHistory = userData.searchHistory || [];
        
        // Create analytics entry without undefined values
        const analyticsEntry = removeUndefined({
          query: search.query || search.name, // Use name as fallback
          name: search.name,
          country: search.country,
          state: search.state,
          lat: search.lat,
          lon: search.lon,
          timestamp: Date.now(),
        });
        
        // Add to search history (keep last 50 for analytics)
        const updatedSearchHistory = [
          analyticsEntry,
          ...searchHistory
        ].slice(0, 50);
        
        await setDoc(userRef, { 
          searchHistory: updatedSearchHistory 
        }, { merge: true });
      } catch (error) {
        console.error('Failed to update user search history for analytics:', error);
      }
    })();
  }, [user]);

  const clearHistory = useCallback(async () => {
    if (!user) return;
    try {
      const ref = doc(db, 'users', user.uid, 'data', 'searchHistory');
      await setDoc(ref, { list: [] }, { merge: true });
    } catch (error) {
      console.error('Failed to clear search history:', error);
    }
  }, [user]);

  return {
    history,
    addToHistory,
    clearHistory,
    loading
  };
}