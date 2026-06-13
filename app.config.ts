import type { ExpoConfig } from "expo/config";

const config: ExpoConfig = {
  name: "Novaterra REMS",
  slug: "novaterra-rems-mobile",
  scheme: "novaterra",
  version: "0.1.0",
  orientation: "portrait",
  userInterfaceStyle: "automatic",
  newArchEnabled: true,
  splash: {
    resizeMode: "contain",
    backgroundColor: "#0b0e14",
  },
  ios: {
    supportsTablet: true,
    bundleIdentifier: "com.novaterra.remsmobile",
    infoPlist: { ITSAppUsesNonExemptEncryption: false },
  },
  android: {
    package: "com.novaterra.remsmobile",
    edgeToEdgeEnabled: true,
    adaptiveIcon: { backgroundColor: "#0b0e14" },
  },
  plugins: [
    "expo-router",
    "expo-asset",
    "expo-secure-store",
    [
      "expo-notifications",
      {
        icon: "./assets/notification-icon.png",
        color: "#d4a93e",
      },
    ],
  ],
  experiments: { typedRoutes: true },
  extra: {
    router: { origin: false },
    eas: process.env.EAS_PROJECT_ID
      ? { projectId: process.env.EAS_PROJECT_ID }
      : undefined,
    supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
    supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
    pushProxyUrl: process.env.EXPO_PUBLIC_PUSH_PROXY_URL,
  },
};

export default config;
