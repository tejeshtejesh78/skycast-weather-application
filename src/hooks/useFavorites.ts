// src/hooks/use-favorites.ts
import { useState, useEffect, useCallback } from "react";
import { doc, setDoc, getDoc, onSnapshot } from "firebase/firestore";
import { db } from "@/firebase";
import { useAuth } from "@/context/AuthContext";

export interface FavoriteCity {
  id: string;
  name: string;
  lat: number;
  lon: number;
  country: string;
  state?: string;
  addedAt: number;
}

export function useFavorites() {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<FavoriteCity[]>([]);
  const [loading, setLoading] = useState(false);

  // Real-time Firestore listener
  useEffect(() => {
    if (!user) {
      setFavorites([]);
      return;
    }
    setLoading(true);
    const ref = doc(db, 'users', user.uid, 'data', 'favorites');
    const unsub = onSnapshot(ref, snap => {
      setFavorites(snap.exists() ? snap.data().list || [] : []);
      setLoading(false);
    });
    return unsub;
  }, [user]);

  // Add favorite city
  const addFavorite = useCallback(async (city: Omit<FavoriteCity, "id" | "addedAt">) => {
    if (!user) return;
    const newFavorite: FavoriteCity = {
      ...city,
      id: `${city.lat}-${city.lon}`,
      addedAt: Date.now(),
    };
    const ref = doc(db, 'users', user.uid, 'data', 'favorites');
    const snapshot = await getDoc(ref);
    const current = snapshot.exists() && snapshot.data().list ? snapshot.data().list : [];
    // Prevent duplicates
    if (current.some((fav: FavoriteCity) => fav.id === newFavorite.id)) return;
    const updated = [...current, newFavorite];
    await setDoc(ref, { list: updated }, { merge: true });
  }, [user]);

  // Remove favorite city
  const removeFavorite = useCallback(async (id: string) => {
    if (!user) return;
    const ref = doc(db, 'users', user.uid, 'data', 'favorites');
    const snapshot = await getDoc(ref);
    const current = snapshot.exists() && snapshot.data().list ? snapshot.data().list : [];
    const updated = current.filter((fav: FavoriteCity) => fav.id !== id);
    await setDoc(ref, { list: updated }, { merge: true });
  }, [user]);

  // Is favorite
  const isFavorite = useCallback((lat: number, lon: number) => {
    return favorites.some(city => city.lat === lat && city.lon === lon);
  }, [favorites]);

  return {
    favorites,
    addFavorite,
    removeFavorite,
    isFavorite,
    loading
  };
}