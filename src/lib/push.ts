import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import Constants from "expo-constants";
import { Platform } from "react-native";
import { supabase } from "@/lib/supabase";

// Show banner + play sound when a remote notification arrives while the app
// is in the foreground.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

async function ensureAndroidChannel() {
  if (Platform.OS !== "android") return;
  await Notifications.setNotificationChannelAsync("default", {
    name: "Default",
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: "#d4a93e",
  });
}

/**
 * Request OS permission, get the Expo push token, and upsert it against the
 * signed-in user in `user_push_tokens`. Returns the token (or null if the user
 * declined / the device is not capable).
 */
export async function registerForPushNotificationsAsync(userId: string) {
  await ensureAndroidChannel();

  if (!Device.isDevice) {
    // Simulators can't receive push.
    return null;
  }

  const { status: existing } = await Notifications.getPermissionsAsync();
  let status = existing;
  if (existing !== "granted") {
    const { status: req } = await Notifications.requestPermissionsAsync();
    status = req;
  }
  if (status !== "granted") return null;

  const projectId =
    (Constants.expoConfig?.extra as any)?.eas?.projectId ??
    (Constants as any)?.easConfig?.projectId;

  const tokenRes = await Notifications.getExpoPushTokenAsync(
    projectId ? { projectId } : undefined,
  );
  const token = tokenRes.data;

  await supabase.from("user_push_tokens").upsert(
    {
      user_id: userId,
      expo_token: token,
      platform: Platform.OS,
      last_seen_at: new Date().toISOString(),
    },
    { onConflict: "expo_token" },
  );

  return token;
}

export async function unregisterPushToken(token: string) {
  if (!token) return;
  await supabase.from("user_push_tokens").delete().eq("expo_token", token);
}
