import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { router } from "expo-router";

import useAuthStore from "@/store/useAuthStore";
import { loginSchema, type UserLoginType } from "@/validations/auth.validation";

export default function LoginScreen() {
  const login = useAuthStore((state) => state.login);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleLogin = async () => {
    setErrorMessage(null);

    const credentials: UserLoginType = { email: email.trim(), password };
    const validation = loginSchema.safeParse(credentials);

    if (!validation.success) {
      setErrorMessage(
        validation.error.issues[0]?.message ?? "Check your login details.",
      );
      return;
    }

    setIsSubmitting(true);
    try {
      await login(validation.data);
      router.replace("/");
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to log in. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View className="dark flex-1 bg-background">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          className="flex-1"
          contentContainerClassName="flex-grow justify-center px-6 py-12"
          keyboardShouldPersistTaps="handled"
        >
          <View className="mb-10">
            <Text className="mb-3 text-sm font-semibold uppercase tracking-[3px] text-primary">
              Trendzo Admin
            </Text>
            <Text className="text-4xl font-bold text-foreground">
              Welcome back
            </Text>
            <Text className="mt-3 text-base leading-6 text-muted-foreground">
              Sign in to manage your store.
            </Text>
          </View>

          <View className="gap-5">
            <View>
              <Text className="mb-2 text-sm font-medium text-foreground">
                Email
              </Text>
              <TextInput
                accessibilityLabel="Email"
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect={false}
                className="rounded-xl border border-input bg-card px-4 py-4 text-base text-card-foreground"
                editable={!isSubmitting}
                keyboardType="email-address"
                onChangeText={(value) => {
                  setEmail(value);
                  setErrorMessage(null);
                }}
                onSubmitEditing={handleLogin}
                placeholder="you@example.com"
                placeholderTextColor="#71717a"
                returnKeyType="next"
                textContentType="emailAddress"
                value={email}
              />
            </View>

            <View>
              <Text className="mb-2 text-sm font-medium text-foreground">
                Password
              </Text>
              <TextInput
                accessibilityLabel="Password"
                autoCapitalize="none"
                autoComplete="current-password"
                className="rounded-xl border border-input bg-card px-4 py-4 text-base text-card-foreground"
                editable={!isSubmitting}
                onChangeText={(value) => {
                  setPassword(value);
                  setErrorMessage(null);
                }}
                onSubmitEditing={handleLogin}
                placeholder="Enter your password"
                placeholderTextColor="#71717a"
                returnKeyType="go"
                secureTextEntry
                textContentType="password"
                value={password}
              />
            </View>

            {errorMessage ? (
              <Text
                accessibilityRole="alert"
                className="text-sm leading-5 text-destructive"
              >
                {errorMessage}
              </Text>
            ) : null}

            <Pressable
              accessibilityRole="button"
              accessibilityState={{
                disabled: isSubmitting,
                busy: isSubmitting,
              }}
              className={`mt-2 min-h-14 flex-row items-center justify-center rounded-xl bg-primary px-4 py-4 ${isSubmitting ? "opacity-70" : "active:opacity-80"}`}
              disabled={isSubmitting}
              onPress={handleLogin}
            >
              {isSubmitting ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text className="text-base font-semibold text-primary-foreground">
                  Sign in
                </Text>
              )}
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
