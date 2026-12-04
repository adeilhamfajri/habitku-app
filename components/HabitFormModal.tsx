import React, { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Habit, HabitInput } from "@/types/habit";
import { useTheme } from "@/hooks/useTheme";
import { HabitColors, HabitEmojis, Radius, Spacing } from "@/constants/theme";

interface Props {
  visible: boolean;
  habit: Habit | null; // null = create
  onClose: () => void;
  onSave: (input: HabitInput) => void;
  onDelete: (id: string) => void;
}

export function HabitFormModal({ visible, habit, onClose, onSave, onDelete }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState<string>("");
  const [emoji, setEmoji] = useState<string>(HabitEmojis[0]);
  const [color, setColor] = useState<string>(HabitColors[0]);
  const [confirmDelete, setConfirmDelete] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setName(habit?.name ?? "");
      setEmoji(habit?.emoji ?? HabitEmojis[0]);
      setColor(habit?.color ?? HabitColors[0]);
      setConfirmDelete(false);
      setError(null);
    }
  }, [visible, habit]);

  const handleSave = () => {
    if (name.trim().length === 0) {
      setError("Nama kebiasaan wajib diisi");
      return;
    }
    onSave({ name, emoji, color });
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <Pressable style={[styles.backdrop, { backgroundColor: colors.overlay }]} onPress={onClose} accessibilityLabel="Tutup" />
        <View style={[styles.sheet, { backgroundColor: colors.surface, paddingBottom: insets.bottom + Spacing.lg }]}>
          <View style={[styles.handle, { backgroundColor: colors.border }]} />

          {/* Header: Batal · Judul · Simpan — tetap terlihat saat keyboard terbuka */}
          <View style={styles.headerRow}>
            <Pressable
              onPress={onClose}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Batal"
              style={({ pressed }) => [styles.headerBtn, { opacity: pressed ? 0.5 : 1 }]}
            >
              <Text style={[styles.headerBtnText, { color: colors.textMuted }]}>Batal</Text>
            </Pressable>
            <Text style={[styles.title, { color: colors.text }]} numberOfLines={1} accessibilityRole="header">
              {habit ? "Edit kebiasaan" : "Kebiasaan baru"}
            </Text>
            <Pressable
              onPress={handleSave}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Simpan kebiasaan"
              style={({ pressed }) => [
                styles.saveBtn,
                { backgroundColor: colors.primaryDark, opacity: pressed ? 0.8 : 1 },
              ]}
            >
              <Text style={[styles.saveText, { color: colors.onPrimary }]}>Simpan</Text>
            </Pressable>
          </View>

          <ScrollView
            style={styles.scroll}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            automaticallyAdjustKeyboardInsets
            showsVerticalScrollIndicator={false}
          >
            <Text style={[styles.label, { color: colors.textMuted }]}>Nama</Text>
            <View
              style={[
                styles.inputWrap,
                { backgroundColor: colors.surfaceAlt, borderColor: error ? colors.danger : colors.border },
              ]}
            >
              <Text style={styles.inputEmoji}>{emoji}</Text>
              <TextInput
                value={name}
                onChangeText={(t) => {
                  setName(t);
                  if (error) setError(null);
                }}
                placeholder="Contoh: Jalan kaki 20 menit"
                placeholderTextColor={colors.textMuted}
                style={[styles.input, { color: colors.text }]}
                maxLength={50}
                autoFocus={!habit}
                returnKeyType="done"
                onSubmitEditing={handleSave}
                accessibilityLabel="Nama kebiasaan"
              />
            </View>
            {error && (
              <Text style={[styles.errorText, { color: colors.danger }]} accessibilityLiveRegion="polite">
                {error}
              </Text>
            )}

            <Text style={[styles.label, { color: colors.textMuted }]}>Ikon</Text>
            <View style={styles.grid}>
              {HabitEmojis.map((e) => (
                <Pressable
                  key={e}
                  onPress={() => setEmoji(e)}
                  accessibilityRole="button"
                  accessibilityLabel={`Ikon ${e}`}
                  accessibilityState={{ selected: e === emoji }}
                  style={({ pressed }) => [
                    styles.emojiCell,
                    {
                      backgroundColor: e === emoji ? color + "33" : colors.surfaceAlt,
                      borderColor: e === emoji ? color : "transparent",
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <Text style={{ fontSize: 22 }}>{e}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={[styles.label, { color: colors.textMuted }]}>Warna</Text>
            <View style={styles.grid}>
              {HabitColors.map((c) => (
                <Pressable
                  key={c}
                  onPress={() => setColor(c)}
                  accessibilityRole="button"
                  accessibilityLabel={`Warna ${c}`}
                  accessibilityState={{ selected: c === color }}
                  style={({ pressed }) => [
                    styles.colorCell,
                    { backgroundColor: c, borderColor: c === color ? colors.text : "transparent", opacity: pressed ? 0.7 : 1 },
                  ]}
                >
                  {c === color && <Ionicons name="checkmark" size={20} color="#FFFFFF" />}
                </Pressable>
              ))}
            </View>

            {habit && (
              <Pressable
                onPress={() => (confirmDelete ? onDelete(habit.id) : setConfirmDelete(true))}
                accessibilityRole="button"
                accessibilityLabel={confirmDelete ? "Konfirmasi hapus" : "Hapus kebiasaan"}
                style={({ pressed }) => [
                  styles.deleteBtn,
                  {
                    borderColor: colors.danger,
                    backgroundColor: confirmDelete ? colors.danger : "transparent",
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Ionicons name="trash-outline" size={18} color={confirmDelete ? "#FFFFFF" : colors.danger} />
                <Text style={[styles.deleteText, { color: confirmDelete ? "#FFFFFF" : colors.danger }]}>
                  {confirmDelete ? "Ketuk lagi untuk menghapus" : "Hapus kebiasaan"}
                </Text>
              </Pressable>
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  sheet: {
    marginTop: "auto",
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    borderCurve: "continuous",
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.sm,
    maxHeight: "90%",
    flexShrink: 1,
  },
  scroll: { flexGrow: 0, flexShrink: 1 },
  handle: { alignSelf: "center", width: 40, height: 5, borderRadius: 3, marginBottom: Spacing.md },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  headerBtn: { minHeight: 44, minWidth: 56, justifyContent: "center" },
  headerBtnText: { fontSize: 16, fontWeight: "500" },
  title: { flex: 1, fontSize: 17, fontWeight: "700", textAlign: "center" },
  saveBtn: {
    minHeight: 36,
    minWidth: 56,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  saveText: { fontSize: 15, fontWeight: "700" },
  label: { fontSize: 13, fontWeight: "600", marginTop: Spacing.lg, marginBottom: Spacing.sm },
  inputWrap: { flexDirection: "row", alignItems: "center", borderRadius: Radius.md, borderWidth: 1, paddingHorizontal: Spacing.md },
  inputEmoji: { fontSize: 22, marginRight: Spacing.sm },
  input: { flex: 1, fontSize: 16, paddingVertical: 14 },
  errorText: { fontSize: 13, marginTop: Spacing.xs, fontWeight: "500" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.sm },
  emojiCell: { width: 48, height: 48, borderRadius: Radius.md, alignItems: "center", justifyContent: "center", borderWidth: 2 },
  colorCell: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", borderWidth: 3 },
  deleteBtn: {
    marginTop: Spacing.xl,
    minHeight: 48,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  deleteText: { fontSize: 15, fontWeight: "600" },
});
