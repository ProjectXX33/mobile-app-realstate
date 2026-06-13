import { useEffect } from "react";
import { Tabs } from "expo-router";
import { View, Text, Platform } from "react-native";
import {
  LayoutDashboard,
  Users,
  Building2,
  CalendarClock,
  User,
} from "lucide-react-native";
import { useAuth } from "@/contexts/AuthContext";
import { useNotifications } from "@/hooks/use-notifications";
import { registerForPushNotificationsAsync } from "@/lib/push";
import { useThemeColors } from "@/lib/theme";

function TabBadge({ count }: { count: number }) {
  if (!count) return null;
  return (
    <View
      style={{
        position: "absolute",
        top: -4,
        right: -8,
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
        {count > 9 ? "9+" : count}
      </Text>
    </View>
  );
}

export default function TabsLayout() {
  const colors = useThemeColors();
  const { user } = useAuth();
  const { unreadCount } = useNotifications();

  // Register the device's Expo push token once the user is signed in.
  // Skipped on web — Expo Notifications doesn't work there.
  useEffect(() => {
    if (!user || Platform.OS === "web") return;
    registerForPushNotificationsAsync(user.id).catch(() => {});
  }, [user?.id]);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.secondary,
        tabBarInactiveTintColor: colors.mutedForeground,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          height: 64,
          paddingTop: 6,
          paddingBottom: 10,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Dashboard",
          tabBarIcon: ({ color, size }) => (
            <LayoutDashboard size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="leads"
        options={{
          title: "Leads",
          tabBarIcon: ({ color, size }) => <Users size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="properties"
        options={{
          title: "Properties",
          tabBarIcon: ({ color, size }) => (
            <Building2 size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="tours"
        options={{
          title: "Tours",
          tabBarIcon: ({ color, size }) => (
            <CalendarClock size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size }) => (
            <View>
              <User size={size} color={color} />
              <TabBadge count={unreadCount} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="notifications"
        options={{ href: null }} // accessible via header bell, not a tab
      />
    </Tabs>
  );
}
