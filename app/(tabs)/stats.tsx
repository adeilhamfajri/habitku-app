// Statistik kebiasaan (diubah di GitHub)
import React, { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useHabits } from "@/context/HabitsContext";
import { useTheme } from "@/hooks/useTheme";
import { Radius, Spacing, ThemeColors } from "@/constants/theme";
import { lastNDays, shortDay, toKey, todayKey } from "@/lib/dates";
import { bestStreak, completionRate, currentStreak } from "@/lib/streak";

type IconName = keyof typeof Ionicons.glyphMap;

function StatCard({ icon, label, value, tint, colors }: { icon: IconName; label: string; value: string; tint: string; colors: ThemeColors }) {
  return (
    <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]} accessible accessibilityLabel={`${label}: ${value}`}>
      <View style={[styles.statIcon, { backgroundColor: tint + "22" }]}>
        <Ionicons name={icon} size={18} color={tint} />
      </View>
      <Text style={[styles.statValue, { color: colors.text }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.textMuted }]}>{label}</Text>
    </View>
  );
}

export default function StatsScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { habits } = useHabits();

  const week = useMemo(() => lastNDays(7), []);
  const month = useMemo(() => lastNDays(30), []);
  const today = todayKey();

  const weekly = week.map((d) => {
    const key = toKey(d);
    const done = habits.filter((h) => h.completions.includes(key)).length;
    return { day: d, key, done, ratio: habits.length ? done / habits.length : 0 };
  });

  const doneToday = habits.filter((h) => h.completions.includes(today)).length;
  const weekAvg = weekly.length ? weekly.reduce((s, w) => s + w.ratio, 0) / weekly.length : 0;
  const topStreak = habits.reduce((m, h) => Math.max(m, bestStreak(h.completions)), 0);
  const totalChecks = habits.reduce((s, h) => s + h.completions.length, 0);

  const perHabit = habits
    .map((h) => ({
      habit: h,
      current: currentStreak(h.completions),
      best: bestStreak(h.completions),
      rate: completionRate(h.completions, month),
    }))
    .sort((a, b) => b.current - a.current);

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ paddingTop: insets.top + Spacing.lg, paddingHorizontal: Spacing.lg, paddingBottom: Spacing.xxl }}
    >
      <Text style={[styles.title, { color: colors.text }]} accessibilityRole="header">
        Statistik
      </Text>
      <Text style={[styles.subtitle, { color: colors.textMuted }]}>Pantau konsistensimu dari waktu ke waktu</Text>

      <View style={styles.statGrid}>
        <StatCard icon="checkmark-done" label="Selesai hari ini" value={`${doneToday}/${habits.length}`} tint={colors.primaryDark} colors={colors} />
        <StatCard icon="calendar" label="Rata-rata 7 hari" value={`${Math.round(weekAvg * 100)}%`} tint="#3B82F6" colors={colors} />
        <StatCard icon="flame" label="Streak terbaik" value={`${topStreak} hari`} tint={colors.flame} colors={colors} />
        <StatCard icon="trophy" label="Total centang" value={`${totalChecks}`} tint="#8B5CF6" colors={colors} />
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>7 hari terakhir</Text>
        <View style={styles.chart}>
          {weekly.map((w) => {
            const isToday = w.key === today;
            return (
              <View key={w.key} style={styles.barCol} accessible accessibilityLabel={`${shortDay(w.day)}: ${w.done} selesai`}>
                <Text style={[styles.barNum, { color: colors.textMuted }]}>{w.done}</Text>
                <View style={[styles.barBg, { backgroundColor: colors.surfaceAlt }]}>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: `${Math.max(w.ratio * 100, w.done > 0 ? 6 : 0)}%`,
                        backgroundColor: isToday ? colors.primaryDark : colors.primary,
                        opacity: isToday ? 1 : 0.7,
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.barDay, { color: isToday ? colors.primaryDark : colors.textMuted, fontWeight: isToday ? "800" : "500" }]}>
                  {shortDay(w.day)}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      <Text style={[styles.sectionTitle, { color: colors.text }]}>Per kebiasaan</Text>
      {perHabit.length === 0 ? (
        <View style={[styles.empty, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={{ fontSize: 40 }}>📊</Text>
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>
            Statistik akan muncul setelah kamu menambah kebiasaan di tab Hari ini.
          </Text>
        </View>
      ) : (
        perHabit.map(({ habit, current, best, rate }, i) => {
          const set = new Set(habit.completions);
          return (
            <Animated.View
              key={habit.id}
              entering={FadeInDown.delay(i * 60).duration(300)}
              style={[styles.habitCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <View style={styles.habitHeader}>
                <View style={[styles.habitEmoji, { backgroundColor: habit.color + "22" }]}>
                  <Text style={{ fontSize: 20 }}>{habit.emoji}</Text>
                </View>
                <Text style={[styles.habitName, { color: colors.text }]} numberOfLines={1}>
                  {habit.name}
                </Text>
                <View style={styles.streakPill}>
                  <Ionicons name="flame" size={14} color={colors.flame} />
                  <Text style={[styles.streakText, { color: colors.flame }]}>{current}</Text>
                </View>
              </View>

              <View style={styles.dots}>
                {week.map((d) => {
                  const done = set.has(toKey(d));
                  return (
                    <View key={toKey(d)} style={styles.dotCol}>
                      <View
                        style={[
                          styles.dot,
                          { backgroundColor: done ? habit.color : colors.surfaceAlt, borderColor: done ? habit.color : colors.border },
                        ]}
                      >
                        {done && <Ionicons name="checkmark" size={12} color="#FFFFFF" />}
                      </View>
                      <Text style={[styles.dotLabel, { color: colors.textMuted }]}>{shortDay(d)}</Text>
                    </View>
                  );
                })}
              </View>

              <View style={styles.habitStats}>
                <Text style={[styles.habitStat, { color: colors.textMuted }]}>
                  Streak terbaik <Text style={{ color: colors.text, fontWeight: "700" }}>{best} hari</Text>
                </Text>
                <Text style={[styles.habitStat, { color: colors.textMuted }]}>
                  30 hari <Text style={{ color: colors.text, fontWeight: "700" }}>{Math.round(rate * 100)}%</Text>
                </Text>
              </View>
              <View style={[styles.rateTrack, { backgroundColor: colors.surfaceAlt }]}>
                <View style={[styles.rateFill, { width: `${rate * 100}%`, backgroundColor: habit.color }]} />
              </View>
            </Animated.View>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 32, fontWeight: "800" },
  subtitle: { fontSize: 14, marginTop: 2 },
  statGrid: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.md, marginTop: Spacing.xl },
  statCard: { flexBasis: "47%", flexGrow: 1, padding: Spacing.lg, borderRadius: Radius.lg, borderWidth: 1 },
  statIcon: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  statValue: { fontSize: 24, fontWeight: "800", marginTop: Spacing.md },
  statLabel: { fontSize: 13, marginTop: 2 },
  card: { marginTop: Spacing.lg, padding: Spacing.lg, borderRadius: Radius.lg, borderWidth: 1 },
  cardTitle: { fontSize: 16, fontWeight: "700" },
  chart: { flexDirection: "row", justifyContent: "space-between", marginTop: Spacing.lg, height: 160 },
  barCol: { flex: 1, alignItems: "center" },
  barNum: { fontSize: 12, marginBottom: 4 },
  barBg: { flex: 1, width: 22, borderRadius: 11, justifyContent: "flex-end", overflow: "hidden" },
  bar: { width: "100%", borderRadius: 11 },
  barDay: { fontSize: 12, marginTop: 6 },
  sectionTitle: { fontSize: 18, fontWeight: "700", marginTop: Spacing.xl, marginBottom: Spacing.md },
  empty: { alignItems: "center", padding: Spacing.xl, borderRadius: Radius.lg, borderWidth: 1, borderStyle: "dashed" },
  emptyText: { textAlign: "center", marginTop: Spacing.sm, fontSize: 14, lineHeight: 20 },
  habitCard: { padding: Spacing.lg, borderRadius: Radius.lg, borderWidth: 1, marginBottom: Spacing.md },
  habitHeader: { flexDirection: "row", alignItems: "center" },
  habitEmoji: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  habitName: { flex: 1, fontSize: 16, fontWeight: "600", marginLeft: Spacing.md },
  streakPill: { flexDirection: "row", alignItems: "center", gap: 3, paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.pill, backgroundColor: "rgba(249,115,22,0.12)" },
  streakText: { fontSize: 14, fontWeight: "800" },
  dots: { flexDirection: "row", justifyContent: "space-between", marginTop: Spacing.lg },
  dotCol: { alignItems: "center", flex: 1 },
  dot: { width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  dotLabel: { fontSize: 11, marginTop: 4 },
  habitStats: { flexDirection: "row", justifyContent: "space-between", marginTop: Spacing.lg },
  habitStat: { fontSize: 13 },
  rateTrack: { height: 6, borderRadius: 3, marginTop: Spacing.sm, overflow: "hidden" },
  rateFill: { height: 6, borderRadius: 3 },
});
