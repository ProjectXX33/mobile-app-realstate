import { ScrollView, View, Text, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Users,
  Target,
  CalendarClock,
  Handshake,
} from "lucide-react-native";
import { ScreenHeader } from "@/components/ScreenHeader";
import { StatCard } from "@/components/StatCard";
import { useDashboard } from "@/hooks/use-dashboard";
import { useAuth } from "@/contexts/AuthContext";

export default function DashboardScreen() {
  const { user } = useAuth();
  const { data, isLoading, refetch, isRefetching } = useDashboard();

  const greeting =
    new Date().getHours() < 12
      ? "Good morning"
      : new Date().getHours() < 18
        ? "Good afternoon"
        : "Good evening";

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark" edges={["top"]}>
      <ScreenHeader
        title={`${greeting}`}
        subtitle={user?.email ?? "Welcome back"}
      />
      <ScrollView
        contentContainerStyle={{ padding: 16, gap: 12 }}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
        }
      >
        <View className="flex-row gap-3">
          <StatCard
            label="My Leads"
            value={isLoading ? "—" : data?.myLeads ?? 0}
            icon={Target}
            tint="#d4a93e"
          />
          <StatCard
            label="Total Leads"
            value={isLoading ? "—" : data?.totalLeads ?? 0}
            icon={Users}
            tint="#3b82f6"
          />
        </View>
        <View className="flex-row gap-3">
          <StatCard
            label="Tours Today"
            value={isLoading ? "—" : data?.toursToday ?? 0}
            icon={CalendarClock}
            tint="#22c55e"
          />
          <StatCard
            label="Deals"
            value={isLoading ? "—" : data?.deals ?? 0}
            icon={Handshake}
            tint="#a855f7"
          />
        </View>

        <View className="mt-4 p-5 rounded-2xl bg-card dark:bg-card-dark border border-border dark:border-border-dark">
          <Text className="text-base font-semibold text-foreground dark:text-foreground-dark">
            Welcome
          </Text>
          <Text className="text-sm text-muted-foreground dark:text-muted-foreground-dark mt-1">
            Tap the Leads, Properties, or Tours tabs below to get started. New
            notifications appear in the bell above.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
