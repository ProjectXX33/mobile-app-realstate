import { useMemo } from "react";
import {
  SectionList,
  View,
  Text,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CalendarClock } from "lucide-react-native";
import { ScreenHeader } from "@/components/ScreenHeader";
import { EmptyState } from "@/components/EmptyState";
import { useTours, type Tour } from "@/hooks/use-tours";

function isToday(d: Date) {
  const n = new Date();
  return (
    d.getFullYear() === n.getFullYear() &&
    d.getMonth() === n.getMonth() &&
    d.getDate() === n.getDate()
  );
}

function TourRow({ tour }: { tour: Tour }) {
  const d = new Date(tour.tour_date);
  const time = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return (
    <View className="px-4 py-3 flex-row items-center">
      <View className="h-12 w-12 rounded-xl bg-muted dark:bg-muted-dark items-center justify-center mr-3">
        <Text className="text-xs text-muted-foreground dark:text-muted-foreground-dark">
          {d.toLocaleDateString([], { month: "short" })}
        </Text>
        <Text className="text-base font-bold text-foreground dark:text-foreground-dark">
          {d.getDate()}
        </Text>
      </View>
      <View className="flex-1">
        <Text className="text-base font-semibold text-foreground dark:text-foreground-dark">
          {tour.lead_name ?? "Lead"}
        </Text>
        <Text className="text-sm text-muted-foreground dark:text-muted-foreground-dark">
          {tour.property_title ?? "Property"}
        </Text>
      </View>
      <Text className="text-sm font-semibold text-secondary">{time}</Text>
    </View>
  );
}

export default function ToursScreen() {
  const q = useTours();

  const sections = useMemo(() => {
    const rows = q.data ?? [];
    const today: Tour[] = [];
    const upcoming: Tour[] = [];
    const past: Tour[] = [];
    const now = new Date();
    for (const t of rows) {
      const d = new Date(t.tour_date);
      if (isToday(d)) today.push(t);
      else if (d > now) upcoming.push(t);
      else past.push(t);
    }
    return [
      { title: "Today", data: today },
      { title: "Upcoming", data: upcoming },
      { title: "Past", data: past },
    ].filter((s) => s.data.length > 0);
  }, [q.data]);

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark" edges={["top"]}>
      <ScreenHeader title="Tours" subtitle={`${q.data?.length ?? 0} scheduled`} />
      <SectionList
        sections={sections}
        keyExtractor={(t) => t.id}
        renderItem={({ item }) => <TourRow tour={item} />}
        renderSectionHeader={({ section: { title } }) => (
          <View className="px-4 py-2 bg-background dark:bg-background-dark">
            <Text className="text-xs font-bold uppercase tracking-wider text-muted-foreground dark:text-muted-foreground-dark">
              {title}
            </Text>
          </View>
        )}
        ItemSeparatorComponent={() => (
          <View className="h-px bg-border dark:bg-border-dark mx-4" />
        )}
        refreshControl={
          <RefreshControl refreshing={q.isRefetching} onRefresh={q.refetch} />
        }
        ListEmptyComponent={
          q.isLoading ? (
            <ActivityIndicator style={{ marginTop: 48 }} />
          ) : (
            <EmptyState
              icon={CalendarClock}
              title="No tours yet"
              body="Schedule a tour from a lead to see it here."
            />
          )
        }
      />
    </SafeAreaView>
  );
}
