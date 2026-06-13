import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Linking,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { ArrowLeft, Phone, Mail, MessageCircle } from "lucide-react-native";
import { supabase } from "@/lib/supabase";
import { useThemeColors } from "@/lib/theme";
import type { Lead } from "@/hooks/use-leads";

export default function LeadDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const colors = useThemeColors();
  const [lead, setLead] = useState<Lead | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("leads")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      setLead(data as unknown as Lead);
      setLoading(false);
    })();
  }, [id]);

  const name =
    lead && (`${lead.first_name ?? ""} ${lead.last_name ?? ""}`.trim() || "Unnamed");

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark" edges={["top"]}>
      <Stack.Screen options={{ headerShown: false }} />
      <View className="flex-row items-center px-4 py-3">
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          className="h-10 w-10 rounded-full items-center justify-center bg-muted dark:bg-muted-dark"
        >
          <ArrowLeft size={20} color={colors.foreground} />
        </Pressable>
        <Text className="ml-3 text-lg font-semibold text-foreground dark:text-foreground-dark">
          Lead
        </Text>
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 64 }} />
      ) : !lead ? (
        <Text className="text-center mt-16 text-muted-foreground dark:text-muted-foreground-dark">
          Lead not found.
        </Text>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
          <View className="items-center pt-2 pb-6">
            <View
              className="h-20 w-20 rounded-full items-center justify-center mb-3"
              style={{ backgroundColor: `${colors.secondary}22` }}
            >
              <Text style={{ color: colors.secondary, fontSize: 28, fontWeight: "700" }}>
                {(name?.[0] ?? "?").toUpperCase()}
              </Text>
            </View>
            <Text className="text-xl font-bold text-foreground dark:text-foreground-dark">
              {name}
            </Text>
            {lead.status ? (
              <Text className="mt-1 text-sm capitalize text-muted-foreground dark:text-muted-foreground-dark">
                {lead.status}
              </Text>
            ) : null}
          </View>

          <View className="flex-row gap-3">
            {lead.phone ? (
              <ActionButton
                icon={<Phone size={18} color="#fff" />}
                label="Call"
                bg="#22c55e"
                onPress={() => Linking.openURL(`tel:${lead.phone}`)}
              />
            ) : null}
            {lead.phone ? (
              <ActionButton
                icon={<MessageCircle size={18} color="#fff" />}
                label="WhatsApp"
                bg="#25D366"
                onPress={() =>
                  Linking.openURL(
                    `https://wa.me/${(lead.phone ?? "").replace(/[^0-9]/g, "")}`,
                  )
                }
              />
            ) : null}
            {lead.email ? (
              <ActionButton
                icon={<Mail size={18} color="#fff" />}
                label="Email"
                bg="#3b82f6"
                onPress={() => Linking.openURL(`mailto:${lead.email}`)}
              />
            ) : null}
          </View>

          <Section label="Phone" value={lead.phone} />
          <Section label="Email" value={lead.email} />
          <Section label="Source" value={lead.source} />
          <Section
            label="Budget"
            value={lead.budget ? lead.budget.toLocaleString() : null}
          />
          <Section
            label="Created"
            value={new Date(lead.created_at).toLocaleString()}
          />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function ActionButton({
  icon,
  label,
  bg,
  onPress,
}: {
  icon: React.ReactNode;
  label: string;
  bg: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className="flex-1 h-12 rounded-xl items-center justify-center flex-row gap-2 active:opacity-80"
      style={{ backgroundColor: bg }}
    >
      {icon}
      <Text style={{ color: "#fff", fontWeight: "600" }}>{label}</Text>
    </Pressable>
  );
}

function Section({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) {
  return (
    <View className="rounded-xl p-4 bg-card dark:bg-card-dark border border-border dark:border-border-dark">
      <Text className="text-xs uppercase tracking-wider text-muted-foreground dark:text-muted-foreground-dark mb-1">
        {label}
      </Text>
      <Text className="text-base text-foreground dark:text-foreground-dark">
        {value ?? "—"}
      </Text>
    </View>
  );
}
