import { View, Text } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { useThemeColors } from "@/lib/theme";

export function EmptyState({
  icon: Icon,
  title,
  body,
}: {
  icon: LucideIcon;
  title: string;
  body?: string;
}) {
  const colors = useThemeColors();
  return (
    <View className="items-center justify-center py-16 px-8">
      <View
        className="h-16 w-16 rounded-2xl items-center justify-center mb-4"
        style={{ backgroundColor: colors.muted }}
      >
        <Icon size={28} color={colors.mutedForeground} />
      </View>
      <Text className="text-base font-semibold text-foreground dark:text-foreground-dark mb-1">
        {title}
      </Text>
      {body ? (
        <Text className="text-sm text-center text-muted-foreground dark:text-muted-foreground-dark">
          {body}
        </Text>
      ) : null}
    </View>
  );
}
