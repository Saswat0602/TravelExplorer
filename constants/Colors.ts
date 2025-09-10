/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

export const lightTheme = {
  primary: "#2563EB", // Vibrant Blue
  secondary: "#7C3AED", // Purple
  accent: "#F59E0B", // Amber
  background: "#FFFFFF", // Pure White
  surface: "#F8FAFC", // Light Gray
  card: "#FFFFFF", // White
  text: "#1F2937", // Dark Gray
  textSecondary: "#6B7280", // Medium Gray
  border: "#E5E7EB", // Light Border
  success: "#10B981", // Green
  warning: "#F59E0B", // Orange
  error: "#EF4444", // Red
  overlay: "rgba(0,0,0,0.5)",
  buttonText: "#FFFFFF", // White text for buttons
  info: "#3B82F6", // Info blue
  tint: "#2563EB", // Same as primary for tint
};

export const darkTheme = {
  primary: "#3B82F6", // Bright Blue
  secondary: "#8B5CF6", // Light Purple
  accent: "#FBBF24", // Golden
  background: "#0F172A", // Deep Dark
  surface: "#1E293B", // Dark Surface
  card: "#334155", // Dark Card
  text: "#F8FAFC", // Light Text
  textSecondary: "#94A3B8", // Light Gray
  border: "#475569", // Dark Border
  success: "#34D399", // Bright Green
  warning: "#FBBF24", // Golden
  error: "#F87171", // Light Red
  overlay: "rgba(0,0,0,0.7)",
  buttonText: "#FFFFFF", // White text for buttons
  info: "#60A5FA", // Light info blue
  tint: "#3B82F6", // Same as primary for tint
};

export const typography = {
  h1: { fontSize: 32, fontWeight: "bold", lineHeight: 40 },
  h2: { fontSize: 28, fontWeight: "bold", lineHeight: 36 },
  h3: { fontSize: 24, fontWeight: "600", lineHeight: 32 },
  h4: { fontSize: 20, fontWeight: "600", lineHeight: 28 },
  body1: { fontSize: 16, fontWeight: "400", lineHeight: 24 },
  body2: { fontSize: 14, fontWeight: "400", lineHeight: 20 },
  caption: { fontSize: 12, fontWeight: "400", lineHeight: 16 },
  button: { fontSize: 16, fontWeight: "600", lineHeight: 24 },
};

export type Theme = typeof lightTheme;
