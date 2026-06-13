import { useMemo, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  TextInput,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Search, UserPlus } from "lucide-react-native";
import { ScreenHeader } from "@/components/ScreenHeader";
import { EmptyState } from "@/components/EmptyState";
import { useLeads, type Lead } from "@/hooks/use-leads";
import { useThemeColors } from "@/lib/theme";

const STATUSES = ["new", "contacted", "qualified", "won", "lost"];

function statusColor(s: string | null) {
  switch (s) {
    case "new":
      return "#3b82f6";
    case "contacted":
      return "#d4a93e";
    case "qualified":
      return "#a855f7";
    case "won":
      return "#22c55e";
    case "lost":
      return "#dc2626";
    default:
      return "#6a7280";
  }
}

function LeadRow({ lead, onPress }: { lead: Lead; onPress: () => void }) {
  const name =
    `${lead.first_name ?? ""} ${lead.last_name ?? ""}`.trim() || "Unnamed";
  const initials = (name[0] ?? "?").toUpperCase();
  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center px-4 py-3 active:opacity-70"
    >
      <View
        className="h-11 w-11 rounded-full items-center justify-center mr-3"
        style={{ backgroundColor: `${statusColor(lead.status)}22` }}
      >
        <Text style={{ color: statusColor(lead.status), fontWeight: "700" }}>
          {initials}
        </Text>
      </View>
      <View className="flex-1">
        <Text className="text-base font-semibold text-foreground dark:text-foreground-dark">
          {name}
        </Text>
        <Text className="text-xs text-muted-foreground dark:text-muted-foreground-dark mt-0.5">
          {lead.phone ?? lead.email ?? "—"}
        </Text>
      </View>
      {lead.status ? (
        <View
          className="px-2 py-1 rounded-full"
          style={{ backgroundColor: `${statusColor(lead.status)}22` }}
        >
          <Text
            className="text-xs font-semibold capitalize"
            style={{ color: statusColor(lead.status) }}
          >
            {lead.status}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

export default function LeadsScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  const filters = useMemo(() => ({ search, status }), [search, status]);
  const q = useLeads(filters);

  const data = useMemo(() => q.data?.pages.flat() ?? [], [q.data]);

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark" edges={["top"]}>
      <ScreenHeader title="Leads" subtitle={`${data.length} loaded`} />

      <View className="px-4 mb-2">
        <View className="flex-row items-center bg-muted dark:bg-muted-dark rounded-xl px-3 h-11">
          <Search size={18} color={colors.mutedForeground} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search by name, phone, email"
            placeholderTextColor={colors.mutedForeground}
            className="flex-1 ml-2 text-foreground dark:text-foreground-dark"
          />
        </View>
      </View>

      <FlatList
        horizontal
        data={["all", ...STATUSES]}
        keyExtractor={(s) => s}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 12, gap: 8, paddingVertical: 8 }}
        renderItem={({ item }) => {
          const active = item === "all" ? status === null : status === item;
          return (
            <Pressable
              onPress={() => setStatus(item === "all" ? null : item)}
              className="px-3 h-8 rounded-full items-center justify-center"
              style={{
                backgroundColor: active ? colors.secondary : colors.muted,
              }}
            >
              <Text
                className="text-xs font-semibold capitalize"
                style={{
                  color: active ? "#fff" : colors.mutedForeground,
                }}
              >
                {item}
              </Text>
            </Pressable>
          );
        }}
      />

      <FlatList
        data={data}
        keyExtractor={(l) => l.id}
        renderItem={({ item }) => (
          <LeadRow
            lead={item}
            onPress={() => router.push(`/(tabs)/leads/${item.id}` as any)}
          />
        )}
        ItemSeparatorComponent={() => (
          <View className="h-px bg-border dark:bg-border-dark mx-4" />
        )}
        refreshControl={
          <RefreshControl refreshing={q.isRefetching} onRefresh={q.refetch} />
        }
        onEndReachedThreshold={0.4}
        onEndReached={() => q.hasNextPage && q.fetchNextPage()}
        ListEmptyComponent={
          q.isLoading ? (
            <ActivityIndicator style={{ marginTop: 48 }} />
          ) : (
            <EmptyState
              icon={UserPlus}
              title="No leads yet"
              body="Try clearing the search or status filter."
            />
          )
        }
        ListFooterComponent={
          q.isFetchingNextPage ? (
            <ActivityIndicator style={{ marginVertical: 16 }} />
          ) : null
        }
      />
    </SafeAreaView>
  );
}
