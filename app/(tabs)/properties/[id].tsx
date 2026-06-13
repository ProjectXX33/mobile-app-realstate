import { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  ActivityIndicator,
  Pressable,
  Share,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  Share2,
  BedDouble,
  Bath,
  Ruler,
  Building2,
} from "lucide-react-native";
import { supabase } from "@/lib/supabase";
import { useThemeColors } from "@/lib/theme";
import type { Property } from "@/hooks/use-properties";

export default function PropertyDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const colors = useThemeColors();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("properties")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      setProperty(data as unknown as Property);
      setLoading(false);
    })();
  }, [id]);

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark" edges={["top"]}>
      <View className="absolute z-10 top-4 left-4 right-4 flex-row justify-between">
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          className="h-10 w-10 rounded-full items-center justify-center"
          style={{ backgroundColor: "rgba(0,0,0,0.55)" }}
        >
          <ArrowLeft size={20} color="#fff" />
        </Pressable>
        <Pressable
          onPress={() =>
            property &&
            Share.share({
              message: `${property.title ?? "Property"} — ${
                property.price ? `AED ${property.price.toLocaleString()}` : ""
              }`,
            })
          }
          hitSlop={12}
          className="h-10 w-10 rounded-full items-center justify-center"
          style={{ backgroundColor: "rgba(0,0,0,0.55)" }}
        >
          <Share2 size={20} color="#fff" />
        </Pressable>
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 64 }} />
      ) : !property ? (
        <Text className="text-center mt-16 text-muted-foreground dark:text-muted-foreground-dark">
          Property not found.
        </Text>
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
          {property.primary_image ? (
            <Image
              source={{ uri: property.primary_image }}
              style={{ width: "100%", height: 280 }}
              resizeMode="cover"
            />
          ) : (
            <View
              style={{
                width: "100%",
                height: 280,
                backgroundColor: "#21262f",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Building2 size={48} color="#6a7280" />
            </View>
          )}

          <View className="p-5">
            <Text className="text-2xl font-bold text-foreground dark:text-foreground-dark">
              {property.title}
            </Text>
            <Text className="text-base text-muted-foreground dark:text-muted-foreground-dark mt-1">
              {[property.area, property.city].filter(Boolean).join(", ")}
            </Text>
            <Text className="text-2xl font-bold text-secondary mt-3">
              {property.price ? `AED ${property.price.toLocaleString()}` : "—"}
            </Text>

            <View className="flex-row gap-3 mt-5">
              <SpecCard
                icon={<BedDouble size={18} color={colors.secondary} />}
                label="Bedrooms"
                value={property.bedrooms ?? "—"}
              />
              <SpecCard
                icon={<Bath size={18} color={colors.secondary} />}
                label="Bathrooms"
                value={property.bathrooms ?? "—"}
              />
              <SpecCard
                icon={<Ruler size={18} color={colors.secondary} />}
                label="Area"
                value={property.area_sqft ?? "—"}
              />
            </View>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function SpecCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}) {
  return (
    <View className="flex-1 rounded-xl p-3 items-center bg-card dark:bg-card-dark border border-border dark:border-border-dark">
      {icon}
      <Text className="text-base font-semibold mt-1 text-foreground dark:text-foreground-dark">
        {value}
      </Text>
      <Text className="text-xs text-muted-foreground dark:text-muted-foreground-dark">
        {label}
      </Text>
    </View>
  );
}
