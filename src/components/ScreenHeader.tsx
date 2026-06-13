import { View, Text, Pressable } from "react-native";
import { Bell } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useNotifications } from "@/hooks/use-notifications";
import { useThemeColors } from "@/lib/theme";

export function ScreenHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  const router = useRouter();
  const colors = useThemeColors();
  const { unreadCount } = useNotifications();

  return (
    <View className="flex-row items-center justify-between px-5 pt-2 pb-3">
      <View className="flex-1">
        <Text className="text-2xl font-bold text-foreground dark:text-foreground-dark">
          {title}
        </Text>
        {subtitle ? (
          <Text className="text-sm text-muted-foreground dark:text-muted-foreground-dark mt-0.5">
            {subtitle}
          </Text>
        ) : null}
      </View>
      <Pressable
        onPress={() => router.push("/(tabs)/notifications")}
        hitSlop={12}
        className="h-11 w-11 rounded-full items-center justify-center bg-muted dark:bg-muted-dark"
      >
        <Bell size={20} color={colors.foreground} />
        {unreadCount > 0 ? (
          <View
            style={{
              position: "absolute",
              top: 8,
              right: 8,
              minWidth: 16,
              height: 16,
              paddingHorizontal: 4,
              borderRadius: 8,
              backgroundColor: "#dc2626",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ color: "#fff", fontSize: 10, fontWeight: "700" }}>
              {unreadCount > 9 ? "9+" : unreadCount}
            </Text>
          </View>
        ) : null}
      </Pressable>
    </View>
  );
}
