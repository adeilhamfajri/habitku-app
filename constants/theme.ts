export const Palette = {
  light: {
    background: "#F4F6F5",
    surface: "#FFFFFF",
    surfaceAlt: "#EEF2F0",
    text: "#0F1A15",
    textMuted: "#5F6E67",
    border: "#E1E7E4",
    primary: "#10B981",
    primaryDark: "#059669",
    onPrimary: "#FFFFFF",
    danger: "#E5484D",
    flame: "#F97316",
    overlay: "rgba(0,0,0,0.4)",
  },
  dark: {
    background: "#0B110E",
    surface: "#151D19",
    surfaceAlt: "#1E2924",
    text: "#EEF4F1",
    textMuted: "#93A39B",
    border: "#26332D",
    primary: "#34D399",
    primaryDark: "#10B981",
    onPrimary: "#04261A",
    danger: "#FF6369",
    flame: "#FB923C",
    overlay: "rgba(0,0,0,0.6)",
  },
};

export type ThemeColors = typeof Palette.light;

export const Spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const Radius = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 };

export const HabitColors: string[] = [
  "#10B981",
  "#3B82F6",
  "#8B5CF6",
  "#EC4899",
  "#F97316",
  "#EAB308",
  "#06B6D4",
  "#EF4444",
];

export const HabitEmojis: string[] = [
  "💧", "📖", "🏃", "🧘", "🥗", "😴", "✍️", "🎸",
  "💊", "🧹", "🙏", "📵", "🚶", "🍎", "💪", "🌱",
];
