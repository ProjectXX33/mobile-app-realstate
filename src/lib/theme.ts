import { useColorScheme } from "react-native";

export type Mode = "light" | "dark";

export const palette = {
  light: {
    background: "#ffffff",
    foreground: "#14181f",
    card: "#ffffff",
    muted: "#f1f3f7",
    mutedForeground: "#6a7280",
    border: "#dde0e6",
    primary: "#000000",
    primaryForeground: "#ffffff",
    secondary: "#d4a93e",
  },
  dark: {
    background: "#0b0e14",
    foreground: "#e8ecf2",
    card: "#161a23",
    muted: "#21262f",
    mutedForeground: "#9aa3b0",
    border: "#2a2f3a",
    primary: "#ebebeb",
    primaryForeground: "#0b0e14",
    secondary: "#d4a93e",
  },
};

export function useThemeColors() {
  const scheme = useColorScheme();
  return palette[scheme === "dark" ? "dark" : "light"];
}
