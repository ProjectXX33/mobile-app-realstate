import { useEffect, useState } from "react";
import {
  View,
  Text,
  Pressable,
  Switch,
  ScrollView,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Notifications from "expo-notifications";
import {
  LogOut,
  Bell,
  Moon,
  ChevronRight,
} from "lucide-react-native";
import { ScreenHeader } from "@/components/ScreenHeader";
import { useAuth } from "@/contexts/AuthContext";
import {
  registerForPushNotificationsAsync,
  unregisterPushToken,
} from "@/lib/push";
import { supabase } from "@/lib/supabase";
import { useThemeColors } from "@/lib/theme";

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const colors = useThemeColors();
  const [pushOn, setPushOn] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      const { status } = await Notifications.getPermissionsAsync();
      if (status !== "granted" || !user) {
        setPushOn(false);
        return;
      }
      const { data } = await supabase
        .from("user_push_tokens")
        .select("expo_token")
        .eq("user_id", user.id)
        .limit(1);
      setPushOn((data?.length ?? 0) > 0);
    })();
  }, [user?.id]);

  const togglePush = async (next: boolean) => {
    if (!user) return;
    setBusy(true);
    if (next) {
      const token = await registerForPushNotificationsAsync(user.id);
      setPushOn(!!token);
      if (!token) {
        Alert.alert(
          "Notifications blocked",
          "Enable notifications for Novaterra in your device Settings.",
        );
      }
    } else {
      const { data } = await supabase
        .from("user_push_tokens")
        .select("expo_token")
        .eq("user_id", user.id);
      await Promise.all(
        (data ?? []).map((r: any) => unregisterPushToken(r.expo_token)),
      );
      setPushOn(false);
    }
    setBusy(false);
  };

  const initials = (user?.email?.[0] ?? "?").toUpperCase();

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark" edges={["top"]}>
      <ScreenHeader title="Profile" />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <View className="items-center pt-2 pb-6">
          <View
            className="h-24 w-24 rounded-full items-center justify-center mb-3"
            style={{ backgroundColor: `${colors.secondary}22` }}
          >
            <Text
              style={{
                color: colors.secondary,
                fontSize: 36,
                fontWeight: "700",
              }}
            >
              {initials}
            </Text>
          </View>
          <Text className="text-lg font-semibold text-foreground dark:text-foreground-dark">
            {user?.email}
          </Text>
        </View>

        <Row
          icon={<Bell size={20} color={colors.foreground} />}
          label="Push notifications"
          right={
            <Switch
              value={pushOn}
              onValueChange={togglePush}
              disabled={busy}
              trackColor={{ true: colors.secondary }}
            />
          }
        />
        <Row
          icon={<Moon size={20} color={colors.foreground} />}
          label="Appearance"
          right={
            <Text className="text-muted-foreground dark:text-muted-foreground-dark">
              System
            </Text>
          }
        />

        <Pressable
          onPress={signOut}
          className="mt-6 h-12 rounded-xl items-center justify-center flex-row gap-2 active:opacity-80"
          style={{ backgroundColor: "#dc2626" }}
        >
          <LogOut size={18} color="#fff" />
          <Text className="text-white font-semibold">Sign out</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({
  icon,
  label,
  right,
}: {
  icon: React.ReactNode;
  label: string;
  right: React.ReactNode;
}) {
  return (
    <View className="flex-row items-center px-4 py-3 rounded-xl bg-card dark:bg-card-dark border border-border dark:border-border-dark">
      <View className="mr-3">{icon}</View>
      <Text className="flex-1 text-base text-foreground dark:text-foreground-dark">
        {label}
      </Text>
      {right}
    </View>
  );
}
