import { MD3LightTheme } from "react-native-paper";

export const colors = {
  primary: "#1E7F5C",
  secondary: "#F28C28",
  background: "#F7FAF8",
  surface: "#FFFFFF",
  text: "#1E2A24",
  muted: "#66756D",
  danger: "#B42318",
};

export const theme = {
  ...MD3LightTheme,
  roundness: 8,
  colors: {
    ...MD3LightTheme.colors,
    primary: colors.primary,
    secondary: colors.secondary,
    background: colors.background,
    surface: colors.surface,
    error: colors.danger,
  },
};
