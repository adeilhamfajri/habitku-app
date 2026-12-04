import { useColorScheme } from "react-native";
import { Palette, ThemeColors } from "@/constants/theme";

export function useTheme(): { colors: ThemeColors; isDark: boolean } {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  return { colors: isDark ? Palette.dark : Palette.light, isDark };
}
