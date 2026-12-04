import React, { useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useHabits } from "@/context/HabitsContext";
import { useTheme } from "@/hooks/useTheme";
import { Radius, Spacing } from "@/constants/theme";
import { formatLongDate, greeting, todayKey } from "@/lib/dates";
import { HabitRow } from "@/components/HabitRow";
import { HabitFormModal } from "@/components/HabitFormModal";
import { Habit, HabitInput } from "@/types/habit";
import { tapLight, tapMedium, tapSuccess } from "@/lib/haptics";

export default function TodayScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { habits, loading, addHabit, updateHabit, deleteHabit, toggleToday } = useHabits();
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [editing, setEditing] = useState<Habit | null>(null);

  const today = todayKey();
  const doneCount = habits.filter((h) => h.completions.includes(today)).length;
  const total = habits.length;
  const pct = total === 0 ? 0 : doneCount / total;

  const openCreate = () => {
    tapLight();
    setEditing(null);
    setModalOpen(true);
  };
  const openEdit = (h: Habit) => {
    tapMedium();
    setEditing(h);
    setModalOpen(true);
  };
  const handleSave = (input: HabitInput) => {
    if (editing) updateHabit(editing.id, input);
    else addHabit(input);
    tapSuccess();
    setModalOpen(false);
  };
  const handleDelete = (id: string) => {
    deleteHabit(id);
    tapMedium();
    setModalOpen(false);
  };
  const handleToggle = (h: Habit) => {
    const wasDone = h.completions.includes(today);
    if (wasDone) tapLight();
    else tapSuccess();
    toggleToday(h.id);
  };

  const message =
    total === 0
      ? "Tambahkan kebiasaan pertamamu"
      : doneCount === total
      ? "Luar biasa! Semua selesai 🎉"
      : doneCount === 0
      ? "Ayo mulai hari ini 💪"
      : `${total - doneCount} lagi, kamu pasti bisa!`;

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={habits}
        keyExtractor={(h) => h.id}
        contentContainerStyle={{ paddingTop: insets.top + Spacing.lg, paddingHorizontal: Spacing.lg, paddingBottom: 120 }}
        ListHeaderComponent={
          <View>
            <Text style={[styles.greeting, { color: colors.textMuted }]}>{greeting()}</Text>
            <Text style={[styles.title, { color: colors.text }]} accessibilityRole="header">
              Hari ini
            </Text>
            <Text style={[styles.date, { color: colors.textMuted }]}>{formatLongDate(new Date())}</Text>

            <LinearGradient
              colors={["#34D399", "#059669"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.progressCard}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.progressLabel}>Progres harian</Text>
                <Text style={styles.progressValue}>
                  {doneCount}
                  <Text style={styles.progressTotal}> / {total}</Text>
                </Text>
                <Text style={styles.progressMsg}>{message}</Text>
              </View>
              <View style={styles.pctCircle}>
                <Text style={styles.pctText}>{Math.round(pct * 100)}%</Text>
              </View>
            </LinearGradient>
            <View style={styles.barTrack}>
              <View style={[styles.barFill, { width: `${pct * 100}%`, backgroundColor: colors.primary }]} />
            </View>

            {total > 0 && (
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Kebiasaan ({total})</Text>
            )}
          </View>
        }
        renderItem={({ item, index }) => (
          <HabitRow
            habit={item}
            index={index}
            done={item.completions.includes(today)}
            onToggle={() => handleToggle(item)}
            onEdit={() => openEdit(item)}
          />
        )}
        ListEmptyComponent={
          <View style={[styles.empty, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={{ fontSize: 48 }}>🌱</Text>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>Belum ada kebiasaan</Text>
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>
              Mulai dari yang kecil: minum air, membaca, atau jalan kaki. Ketuk tombol + untuk menambah.
            </Text>
          </View>
        }
        ListFooterComponent={
          total > 0 ? (
            <Text style={[styles.hint, { color: colors.textMuted }]}>Ketuk untuk centang · Tahan untuk edit</Text>
          ) : undefined
        }
      />

      <Pressable
        onPress={openCreate}
        accessibilityRole="button"
        accessibilityLabel="Tambah kebiasaan"
        style={({ pressed }) => [
          styles.fab,
          { backgroundColor: colors.primaryDark, bottom: Spacing.xl, transform: [{ scale: pressed ? 0.94 : 1 }] },
        ]}
      >
        <Ionicons name="add" size={30} color="#FFFFFF" />
      </Pressable>

      <HabitFormModal
        visible={modalOpen}
        habit={editing}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        onDelete={handleDelete}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  greeting: { fontSize: 15, fontWeight: "500" },
  title: { fontSize: 32, fontWeight: "800", marginTop: 2 },
  date: { fontSize: 14, marginTop: 2 },
  progressCard: {
    marginTop: Spacing.xl,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    flexDirection: "row",
    alignItems: "center",
  },
  progressLabel: { color: "rgba(255,255,255,0.85)", fontSize: 14, fontWeight: "600" },
  progressValue: { color: "#FFFFFF", fontSize: 40, fontWeight: "800", marginTop: 4 },
  progressTotal: { fontSize: 22, fontWeight: "600", color: "rgba(255,255,255,0.8)" },
  progressMsg: { color: "#FFFFFF", fontSize: 14, marginTop: 4, fontWeight: "500" },
  pctCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 4,
    borderColor: "rgba(255,255,255,0.5)",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.15)",
  },
  pctText: { color: "#FFFFFF", fontSize: 20, fontWeight: "800" },
  barTrack: { height: 6, borderRadius: 3, backgroundColor: "rgba(16,185,129,0.18)", marginTop: Spacing.md, overflow: "hidden" },
  barFill: { height: 6, borderRadius: 3 },
  sectionTitle: { fontSize: 18, fontWeight: "700", marginTop: Spacing.xl, marginBottom: Spacing.md },
  empty: {
    marginTop: Spacing.xl,
    alignItems: "center",
    padding: Spacing.xxl,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderStyle: "dashed",
  },
  emptyTitle: { fontSize: 18, fontWeight: "700", marginTop: Spacing.md },
  emptyText: { fontSize: 14, textAlign: "center", marginTop: Spacing.sm, lineHeight: 20 },
  hint: { textAlign: "center", fontSize: 13, marginTop: Spacing.sm },
  fab: {
    position: "absolute",
    right: Spacing.xl,
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
});
