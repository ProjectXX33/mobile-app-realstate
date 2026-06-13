import {
  View,
  Text,
  FlatList,
  Pressable,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  Bell,
  BellOff,
  CheckCheck,
} from "lucide-react-native";
import { formatDistanceToNow } from "date-fns";
import {
  useNotifications,
  type NotificationRow,
} from "@/hooks/use-notifications";
import { EmptyState } from "@/components/EmptyState";
import { useThemeColors } from "@/lib/theme";

function deepLinkFor(n: NotificationRow): string | null {
  if (n.lead_id) return `/(tabs)/leads/${n.lead_id}`;
  if (n.property_id) return `/(tabs)/properties/${n.property_id}`;
  if (n.entity_type === "lead" && n.entity_id)
    return `/(tabs)/leads/${n.entity_id}`;
  if (n.entity_type === "property" && n.entity_id)
    return `/(tabs)/properties/${n.entity_id}`;
  return null;
}

export default function NotificationsScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const { rows, loading, refresh, markAllRead, markRead, unreadCount } =
    useNotifications();

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark" edges={["top"]}>
      <View className="flex-row items-center justify-between px-4 py-3">
        <View className="flex-row items-center">
          <Pressable
            onPress={() => router.back()}
            hitSlop={12}
            className="h-10 w-10 rounded-full items-center justify-center bg-muted dark:bg-muted-dark"
          >
            <ArrowLeft size={20} color={colors.foreground} />
          </Pressable>
          <Text className="ml-3 text-lg font-semibold text-foreground dark:text-foreground-dark">
            Notifications
          </Text>
        </View>
        {unreadCount > 0 ? (
          <Pressable
            onPress={markAllRead}
            hitSlop={12}
            className="flex-row items-center gap-1 px-3 h-9 rounded-full"
            style={{ backgroundColor: colors.muted }}
          >
            <CheckCheck size={16} color={colors.foreground} />
            <Text className="text-xs font-semibold text-foreground dark:text-foreground-dark">
              Mark all read
            </Text>
          </Pressable>
        ) : null}
      </View>

      <FlatList
        data={rows}
        keyExtractor={(r) => r.id}
        renderItem={({ item }) => {
          const unread = !item.is_read;
          return (
            <Pressable
              onPress={async () => {
                if (unread) await markRead(item.id);
                const link = deepLinkFor(item);
                if (link) router.push(link as any);
              }}
              className="px-4 py-3 flex-row active:opacity-70"
              style={
                unread
                  ? { backgroundColor: `${colors.secondary}11` }
                  : undefined
              }
            >
              <View className="mr-3 mt-1">
                <View
                  className="h-10 w-10 rounded-full items-center justify-center"
                  style={{
                    backgroundColor: unread
                      ? `${colors.secondary}33`
                      : colors.muted,
                  }}
                >
                  <Bell
                    size={18}
                    color={unread ? colors.secondary : colors.mutedForeground}
                  />
                </View>
              </View>
              <View className="flex-1">
                <Text className="text-base font-semibold text-foreground dark:text-foreground-dark">
                  {item.title ?? "Notification"}
                </Text>
                {item.message ? (
                  <Text
                    className="text-sm text-muted-foreground dark:text-muted-foreground-dark mt-0.5"
                    numberOfLines={2}
                  >
                    {item.message}
                  </Text>
                ) : null}
                <Text className="text-xs text-muted-foreground dark:text-muted-foreground-dark mt-1">
                  {formatDistanceToNow(new Date(item.created_at), {
                    addSuffix: true,
                  })}
                </Text>
              </View>
              {unread ? (
                <View
                  style={{
                    height: 8,
                    width: 8,
                    borderRadius: 4,
                    backgroundColor: colors.secondary,
                    marginTop: 8,
                  }}
                />
              ) : null}
            </Pressable>
          );
        }}
        ItemSeparatorComponent={() => (
          <View className="h-px bg-border dark:bg-border-dark mx-4" />
        )}
        refreshControl={
          <RefreshControl refreshing={false} onRefresh={refresh} />
        }
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator style={{ marginTop: 48 }} />
          ) : (
            <EmptyState
              icon={BellOff}
              title="No notifications"
              body="You'll see new leads, tour reminders, and updates here."
            />
          )
        }
      />
    </SafeAreaView>
  );
}
