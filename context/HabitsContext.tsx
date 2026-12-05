import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Habit, HabitInput } from "@/types/habit";
import { addDays, toKey, todayKey } from "@/lib/dates";

const STORAGE_KEY = "habitku.habits.v1";

interface HabitsContextValue {
  habits: Habit[];
  loading: boolean;
  addHabit: (input: HabitInput) => void;
  updateHabit: (id: string, input: HabitInput) => void;
  deleteHabit: (id: string) => void;
  toggleToday: (id: string) => void;
}

const HabitsContext = createContext<HabitsContextValue | null>(null);

function sampleHabits(): Habit[] {
  const today = new Date();
  const keys = (offsets: number[]): string[] => offsets.map((o) => toKey(addDays(today, -o)));
  const created = toKey(addDays(today, -10));
  return [
    { id: "s1", name: "Minum 8 gelas air", emoji: "💧", color: "#3B82F6", createdAt: created, completions: keys([1, 2, 3, 4, 6, 7]) },
    { id: "s2", name: "Baca buku 15 menit", emoji: "📖", color: "#8B5CF6", createdAt: created, completions: keys([1, 2, 5, 6]) },
    { id: "s3", name: "Olahraga ringan", emoji: "🏃", color: "#F97316", createdAt: created, completions: keys([2, 4, 8]) },
  ];
}

export function HabitsProvider({ children }: { children: React.ReactNode }) {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) setHabits(JSON.parse(raw) as Habit[]);
        else setHabits(sampleHabits());
      } catch {
        setHabits([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    // Tunggu data lama selesai dimuat agar tidak tertimpa daftar kosong.
    if (loading) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(habits)).catch((e: unknown) => {
      console.warn("Gagal menyimpan kebiasaan", e);
    });
  }, [habits, loading]);

  const addHabit = useCallback((input: HabitInput) => {
    const habit: Habit = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: input.name.trim(),
      emoji: input.emoji,
      color: input.color,
      createdAt: todayKey(),
      completions: [],
    };
    setHabits((prev) => [...prev, habit]);
  }, []);

  const updateHabit = useCallback((id: string, input: HabitInput) => {
    setHabits((prev) =>
      prev.map((h) => (h.id === id ? { ...h, name: input.name.trim(), emoji: input.emoji, color: input.color } : h))
    );
  }, []);

  const deleteHabit = useCallback((id: string) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));
  }, []);

  const toggleToday = useCallback((id: string) => {
    const key = todayKey();
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== id) return h;
        const done = h.completions.includes(key);
        return {
          ...h,
          completions: done ? h.completions.filter((c) => c !== key) : [...h.completions, key],
        };
      })
    );
  }, []);

  const value = useMemo<HabitsContextValue>(
    () => ({ habits, loading, addHabit, updateHabit, deleteHabit, toggleToday }),
    [habits, loading, addHabit, updateHabit, deleteHabit, toggleToday]
  );

  return <HabitsContext.Provider value={value}>{children}</HabitsContext.Provider>;
}

export function useHabits(): HabitsContextValue {
  const ctx = useContext(HabitsContext);
  if (!ctx) throw new Error("useHabits must be used inside HabitsProvider");
  return ctx;
}
