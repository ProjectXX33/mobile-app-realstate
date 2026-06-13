import { View, Text } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { useThemeColors } from "@/lib/theme";

export function StatCard({
  label,
  value,
  icon: Icon,
  tint = "#d4a93e",
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tint?: string;
}) {
  const colors = useThemeColors();
  return (
    <View
      className="flex-1 rounded-2xl p-4 bg-card dark:bg-card-dark border border-border dark:border-border-dark"
      style={{ minWidth: 0 }}
    >
      <View className="flex-row items-center justify-between mb-3">
        <View
          className="h-9 w-9 rounded-xl items-center justify-center"
          style={{ backgroundColor: `${tint}22` }}
        >
          <Icon size={18} color={tint} />
        </View>
      </View>
      <Text className="text-2xl font-bold text-foreground dark:text-foreground-dark">
        {value}
      </Text>
      <Text className="text-xs text-muted-foreground dark:text-muted-foreground-dark mt-1">
        {label}
      </Text>
    </View>
  );
}
