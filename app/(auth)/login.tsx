import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "@/contexts/AuthContext";

export default function LoginScreen() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async () => {
    setBusy(true);
    setError(null);
    const { error } = await signIn(email.trim(), password);
    setBusy(false);
    if (error) setError(error);
  };

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1"
      >
        <View className="flex-1 justify-center px-7">
          <View className="mb-12 items-center">
            <View className="h-16 w-16 rounded-2xl bg-secondary items-center justify-center mb-4">
              <Text className="text-3xl font-bold text-white">N</Text>
            </View>
            <Text className="text-3xl font-bold text-foreground dark:text-foreground-dark">
              Novaterra REMS
            </Text>
            <Text className="text-muted-foreground dark:text-muted-foreground-dark mt-1">
              Sign in to your account
            </Text>
          </View>

          <View className="gap-4">
            <View>
              <Text className="text-sm mb-2 text-foreground dark:text-foreground-dark">
                Email
              </Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
                placeholder="you@novaterra.app"
                placeholderTextColor="#9aa3b0"
                className="h-12 rounded-xl border border-border dark:border-border-dark px-4 text-foreground dark:text-foreground-dark"
              />
            </View>
            <View>
              <Text className="text-sm mb-2 text-foreground dark:text-foreground-dark">
                Password
              </Text>
              <TextInput
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoComplete="password"
                placeholder="••••••••"
                placeholderTextColor="#9aa3b0"
                className="h-12 rounded-xl border border-border dark:border-border-dark px-4 text-foreground dark:text-foreground-dark"
              />
            </View>

            {error ? (
              <Text className="text-destructive text-sm">{error}</Text>
            ) : null}

            <Pressable
              onPress={onSubmit}
              disabled={busy || !email || !password}
              className="h-12 rounded-xl bg-primary dark:bg-primary-dark items-center justify-center mt-2 active:opacity-80 disabled:opacity-50"
            >
              {busy ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="text-primary-foreground dark:text-primary-foreground-dark font-semibold">
                  Sign in
                </Text>
              )}
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
