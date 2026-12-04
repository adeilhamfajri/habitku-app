import { Link } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/hooks/useTheme";

export default function NotFound() {
  const { colors } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={{ fontSize: 48 }}>🧭</Text>
      <Text style={[styles.title, { color: colors.text }]}>Halaman tidak ditemukan</Text>
      <Link href="/" style={[styles.link, { color: colors.primaryDark }]}>
        Kembali ke Hari ini
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  title: { fontSize: 20, fontWeight: "700", marginTop: 12 },
  link: { fontSize: 16, fontWeight: "600", marginTop: 16, padding: 12 },
});
