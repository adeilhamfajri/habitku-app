import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown, LinearTransition } from "react-native-reanimated";
import { Habit } from "@/types/habit";
import { useTheme } from "@/hooks/useTheme";
import { Radius, Spacing } from "@/constants/theme";
import { currentStreak } from "@/lib/streak";

interface Props {
  habit: Habit;
  done: boolean;
  index: number;
  onToggle: () => void;
  onEdit: () => void;
}

export function HabitRow({ habit, done, index, onToggle, onEdit }: Props) {
  const { colors } = useTheme();
  const streak = currentStreak(habit.completions);

  return (
    <Animated.View entering={FadeInDown.delay(index * 50).duration(300)} layout={LinearTransition}>
      <Pressable
        onPress={onToggle}
        onLongPress={onEdit}
        delayLongPress={350}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: done }}
        accessibilityLabel={`${habit.name}, ${done ? "selesai" : "belum selesai"}, streak ${streak} hari`}
        accessibilityHint="Ketuk untuk centang, tahan untuk edit"
        style={({ pressed }) => [
          styles.row,
          {
            backgroundColor: colors.surface,
            borderColor: done ? habit.color : colors.border,
            opacity: pressed ? 0.85 : 1,
            transform: [{ scale: pressed ? 0.98 : 1 }],
          },
        ]}
      >
        <View style={[styles.emojiWrap, { backgroundColor: habit.color + "22" }]}>
          <Text style={styles.emoji}>{habit.emoji}</Text>
        </View>
        <View style={styles.body}>
          <Text
            style={[
              styles.name,
              { color: colors.text, textDecorationLine: done ? "line-through" : "none", opacity: done ? 0.6 : 1 },
            ]}
            numberOfLines={2}
          >
            {habit.name}
          </Text>
          <View style={styles.metaRow}>
            <Ionicons name="flame" size={14} color={streak > 0 ? colors.flame : colors.textMuted} />
            <Text style={[styles.meta, { color: streak > 0 ? colors.flame : colors.textMuted }]}>
              {streak > 0 ? `${streak} hari berturut-turut` : "Mulai streak hari ini"}
            </Text>
          </View>
        </View>
        <Pressable
          onPress={onEdit}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={`Edit ${habit.name}`}
          style={({ pressed }) => [styles.more, { opacity: pressed ? 0.5 : 1 }]}
        >
          <Ionicons name="ellipsis-horizontal" size={18} color={colors.textMuted} />
        </Pressable>
        <View
          style={[
            styles.check,
            { borderColor: done ? habit.color : colors.border, backgroundColor: done ? habit.color : "transparent" },
          ]}
        >
          {done && <Ionicons name="checkmark" size={20} color="#FFFFFF" />}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    marginBottom: Spacing.md,
    minHeight: 72,
  },
  emojiWrap: { width: 48, height: 48, borderRadius: Radius.md, alignItems: "center", justifyContent: "center" },
  emoji: { fontSize: 24 },
  body: { flex: 1, marginLeft: Spacing.md },
  name: { fontSize: 16, fontWeight: "600" },
  metaRow: { flexDirection: "row", alignItems: "center", marginTop: 4, gap: 4 },
  meta: { fontSize: 13, fontWeight: "500" },
  more: { width: 36, height: 44, alignItems: "center", justifyContent: "center" },
  check: { width: 34, height: 34, borderRadius: 17, borderWidth: 2, alignItems: "center", justifyContent: "center" },
});
