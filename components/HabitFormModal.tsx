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

  useEffect(() => {
    if (visible) {
      setName(habit?.name ?? "");
      setEmoji(habit?.emoji ?? HabitEmojis[0]);
      setColor(habit?.color ?? HabitColors[0]);
      setConfirmDelete(false);
    }
  }, [visible, habit]);

  const canSave = name.trim().length > 0;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <Pressable style={[styles.backdrop, { backgroundColor: colors.overlay }]} onPress={onClose} accessibilityLabel="Tutup" />
        <View style={[styles.sheet, { backgroundColor: colors.surface, paddingBottom: insets.bottom + Spacing.lg }]}>
          <View style={[styles.handle, { backgroundColor: colors.border }]} />
          <View style={styles.headerRow}>
            <Text style={[styles.title, { color: colors.text }]}>{habit ? "Edit kebiasaan" : "Kebiasaan baru"}</Text>
            <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button" accessibilityLabel="Tutup">
              <Ionicons name="close" size={26} color={colors.textMuted} />
            </Pressable>
          </View>

          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <Text style={[styles.label, { color: colors.textMuted }]}>Nama</Text>
            <View style={[styles.inputWrap, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
              <Text style={styles.inputEmoji}>{emoji}</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Contoh: Jalan kaki 20 menit"
                placeholderTextColor={colors.textMuted}
                style={[styles.input, { color: colors.text }]}
                maxLength={50}
                autoFocus={!habit}
                returnKeyType="done"
                accessibilityLabel="Nama kebiasaan"
              />
            </View>

            <Text style={[styles.label, { color: colors.textMuted }]}>Ikon</Text>
            <View style={styles.grid}>
              {HabitEmojis.map((e) => (
                <Pressable
                  key={e}
                  onPress={() => setEmoji(e)}
                  accessibilityRole="button"
                  accessibilityLabel={`Ikon ${e}`}
                  accessibilityState={{ selected: e === emoji }}
                  style={[
                    styles.emojiCell,
                    {
                      backgroundColor: e === emoji ? color + "33" : colors.surfaceAlt,
                      borderColor: e === emoji ? color : "transparent",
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
                  style={[styles.colorCell, { backgroundColor: c, borderColor: c === color ? colors.text : "transparent" }]}
                >
                  {c === color && <Ionicons name="checkmark" size={20} color="#FFFFFF" />}
                </Pressable>
              ))}
            </View>

            <Pressable
              disabled={!canSave}
              onPress={() => onSave({ name, emoji, color })}
              accessibilityRole="button"
              accessibilityLabel="Simpan kebiasaan"
              style={({ pressed }) => [
                styles.primaryBtn,
                { backgroundColor: canSave ? colors.primaryDark : colors.border, opacity: pressed ? 0.85 : 1 },
              ]}
            >
              <Text style={[styles.primaryText, { color: canSave ? "#FFFFFF" : colors.textMuted }]}>
                {habit ? "Simpan perubahan" : "Tambah kebiasaan"}
              </Text>
            </Pressable>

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
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.sm,
    maxHeight: "90%",
  },
  handle: { alignSelf: "center", width: 40, height: 5, borderRadius: 3, marginBottom: Spacing.md },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: Spacing.md },
  title: { fontSize: 20, fontWeight: "700" },
  label: { fontSize: 13, fontWeight: "600", marginTop: Spacing.lg, marginBottom: Spacing.sm, textTransform: "uppercase", letterSpacing: 0.5 },
  inputWrap: { flexDirection: "row", alignItems: "center", borderRadius: Radius.md, borderWidth: 1, paddingHorizontal: Spacing.md },
  inputEmoji: { fontSize: 22, marginRight: Spacing.sm },
  input: { flex: 1, fontSize: 16, paddingVertical: 14 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.sm },
  emojiCell: { width: 48, height: 48, borderRadius: Radius.md, alignItems: "center", justifyContent: "center", borderWidth: 2 },
  colorCell: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", borderWidth: 3 },
  primaryBtn: { marginTop: Spacing.xl, height: 52, borderRadius: Radius.md, alignItems: "center", justifyContent: "center" },
  primaryText: { fontSize: 16, fontWeight: "700" },
  deleteBtn: {
    marginTop: Spacing.md,
    height: 48,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
  },
  deleteText: { fontSize: 15, fontWeight: "600" },
});
