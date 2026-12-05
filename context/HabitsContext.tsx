import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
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

function isHabitArray(value: unknown): value is Habit[] {
  return (
    Array.isArray(value) &&
    value.every(
      (h) =>
        typeof h === "object" &&
        h !== null &&
        typeof (h as Habit).id === "string" &&
        typeof (h as Habit).name === "string" &&
        Array.isArray((h as Habit).completions)
    )
  );
}

export function HabitsProvider({ children }: { children: React.ReactNode }) {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  // Selalu berisi daftar terbaru, supaya setiap perubahan bisa langsung ditulis ke HP.
  const habitsRef = useRef<Habit[]>([]);
  // Antrean penulisan: menjamin urutan simpan sama dengan urutan perubahan.
  const writeQueue = useRef<Promise<void>>(Promise.resolve());
  // Jika pemuatan gagal, jangan menimpa data lama di HP dengan daftar kosong.
  const canPersist = useRef<boolean>(false);

  const persist = useCallback((next: Habit[]) => {
    if (!canPersist.current) return;
    const json = JSON.stringify(next);
    writeQueue.current = writeQueue.current
      .then(() => AsyncStorage.setItem(STORAGE_KEY, json))
      .catch((e: unknown) => {
        console.warn("Gagal menyimpan kebiasaan", e);
      });
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      let initial: Habit[] = [];
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw !== null) {
          const parsed: unknown = JSON.parse(raw);
          initial = isHabitArray(parsed) ? parsed : [];
        } else {
          initial = sampleHabits();
        }
        canPersist.current = true;
        // Simpan langsung contoh awal agar restart berikutnya membaca data dari HP.
        if (raw === null) persist(initial);
      } catch (e: unknown) {
        console.warn("Gagal memuat kebiasaan", e);
        initial = [];
      }
      if (cancelled) return;
      habitsRef.current = initial;
      setHabits(initial);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [persist]);

  /** Hitung daftar baru, tampilkan, dan langsung tulis ke penyimpanan HP. */
  const commit = useCallback(
    (updater: (prev: Habit[]) => Habit[]) => {
      const next = updater(habitsRef.current);
      habitsRef.current = next;
      setHabits(next);
      persist(next);
    },
    [persist]
  );

  const addHabit = useCallback(
    (input: HabitInput) => {
      const habit: Habit = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: input.name.trim(),
        emoji: input.emoji,
        color: input.color,
        createdAt: todayKey(),
        completions: [],
      };
      commit((prev) => [...prev, habit]);
    },
    [commit]
  );

  const updateHabit = useCallback(
    (id: string, input: HabitInput) => {
      commit((prev) =>
        prev.map((h) => (h.id === id ? { ...h, name: input.name.trim(), emoji: input.emoji, color: input.color } : h))
      );
    },
    [commit]
  );

  const deleteHabit = useCallback(
    (id: string) => {
      commit((prev) => prev.filter((h) => h.id !== id));
    },
    [commit]
  );

  const toggleToday = useCallback(
    (id: string) => {
      const key = todayKey();
      commit((prev) =>
        prev.map((h) => {
          if (h.id !== id) return h;
          const done = h.completions.includes(key);
          return {
            ...h,
            completions: done ? h.completions.filter((c) => c !== key) : [...h.completions, key],
          };
        })
      );
    },
    [commit]
  );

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
