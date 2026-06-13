import "../global.css";
import { useEffect, useRef } from "react";
import { Platform } from "react-native";
import { Stack, useRouter, useSegments } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { QueryClientProvider } from "@tanstack/react-query";
import * as Notifications from "expo-notifications";

import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { queryClient } from "@/lib/queryClient";

function RouteGate({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    const inAuth = segments[0] === "(auth)";
    if (!session && !inAuth) router.replace("/(auth)/login");
    else if (session && inAuth) router.replace("/(tabs)");
  }, [session, loading, segments, router]);

  return <>{children}</>;
}

function NotificationTapHandler() {
  const router = useRouter();
  const lastHandled = useRef<string | null>(null);

  useEffect(() => {
    // Notifications API isn't implemented on web — bail early.
    if (Platform.OS === "web") return;

    // Cold start: app was launched from a notification tap
    Notifications.getLastNotificationResponseAsync().then((res) => {
      if (!res) return;
      const data = res.notification.request.content.data as any;
      if (data?.deep_link && lastHandled.current !== res.notification.request.identifier) {
        lastHandled.current = res.notification.request.identifier;
        router.push(data.deep_link as any);
      }
    });

    const sub = Notifications.addNotificationResponseReceivedListener((res) => {
      const data = res.notification.request.content.data as any;
      if (data?.deep_link) router.push(data.deep_link as any);
    });
    return () => sub.remove();
  }, [router]);

  return null;
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <RouteGate>
              <NotificationTapHandler />
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="(auth)" />
                <Stack.Screen name="(tabs)" />
              </Stack>
              <StatusBar style="auto" />
            </RouteGate>
          </AuthProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
