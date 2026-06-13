import { useMemo, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  Pressable,
  TextInput,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Search, Building2, BedDouble, Bath, Ruler } from "lucide-react-native";
import { ScreenHeader } from "@/components/ScreenHeader";
import { EmptyState } from "@/components/EmptyState";
import {
  useProperties,
  type Property,
  type PropertyKind,
} from "@/hooks/use-properties";
import { useThemeColors } from "@/lib/theme";

const TABS: { key: PropertyKind; label: string }[] = [
  { key: "resale", label: "Resale" },
  { key: "broker", label: "Broker" },
  { key: "project", label: "Projects" },
];

function PropertyCard({
  property,
  onPress,
}: {
  property: Property;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className="rounded-2xl overflow-hidden bg-card dark:bg-card-dark border border-border dark:border-border-dark mb-3 active:opacity-80"
    >
      {property.primary_image ? (
        <Image
          source={{ uri: property.primary_image }}
          style={{ width: "100%", height: 180 }}
          resizeMode="cover"
        />
      ) : (
        <View
          style={{
            width: "100%",
            height: 180,
            backgroundColor: "#21262f",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Building2 size={32} color="#6a7280" />
        </View>
      )}
      <View className="p-4">
        <Text
          className="text-base font-semibold text-foreground dark:text-foreground-dark"
          numberOfLines={1}
        >
          {property.title ?? "Untitled"}
        </Text>
        <Text className="text-sm text-muted-foreground dark:text-muted-foreground-dark mt-0.5">
          {[property.area, property.city].filter(Boolean).join(", ") || "—"}
        </Text>
        <View className="flex-row items-center justify-between mt-3">
          <Text className="text-lg font-bold text-secondary">
            {property.price
              ? `AED ${property.price.toLocaleString()}`
              : "Price on request"}
          </Text>
          <View className="flex-row gap-3">
            {property.bedrooms != null ? (
              <Chip icon={<BedDouble size={12} color="#9aa3b0" />} text={`${property.bedrooms}`} />
            ) : null}
            {property.bathrooms != null ? (
              <Chip icon={<Bath size={12} color="#9aa3b0" />} text={`${property.bathrooms}`} />
            ) : null}
            {property.area_sqft != null ? (
              <Chip icon={<Ruler size={12} color="#9aa3b0" />} text={`${property.area_sqft}`} />
            ) : null}
          </View>
        </View>
      </View>
    </Pressable>
  );
}

function Chip({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <View className="flex-row items-center gap-1">
      {icon}
      <Text className="text-xs text-muted-foreground dark:text-muted-foreground-dark">
        {text}
      </Text>
    </View>
  );
}

export default function PropertiesScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const [tab, setTab] = useState<PropertyKind>("resale");
  const [search, setSearch] = useState("");
  const q = useProperties(tab, search);
  const data = useMemo(() => q.data?.pages.flat() ?? [], [q.data]);

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark" edges={["top"]}>
      <ScreenHeader title="Properties" subtitle={`${data.length} loaded`} />

      <View className="px-4 mb-2">
        <View className="flex-row items-center bg-muted dark:bg-muted-dark rounded-xl px-3 h-11">
          <Search size={18} color={colors.mutedForeground} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search properties"
            placeholderTextColor={colors.mutedForeground}
            className="flex-1 ml-2 text-foreground dark:text-foreground-dark"
          />
        </View>
      </View>

      <View className="flex-row px-4 gap-2 mb-2">
        {TABS.map((t) => {
          const active = tab === t.key;
          return (
            <Pressable
              key={t.key}
              onPress={() => setTab(t.key)}
              className="flex-1 h-10 rounded-xl items-center justify-center"
              style={{
                backgroundColor: active ? colors.secondary : colors.muted,
              }}
            >
              <Text
                style={{
                  color: active ? "#fff" : colors.mutedForeground,
                  fontWeight: "600",
                  fontSize: 13,
                }}
              >
                {t.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <FlatList
        data={data}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <PropertyCard
            property={item}
            onPress={() => router.push(`/(tabs)/properties/${item.id}` as any)}
          />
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
              icon={Building2}
              title="No properties"
              body="Try a different tab or clear the search."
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
