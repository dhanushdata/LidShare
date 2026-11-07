import type { PropsWithChildren } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { colors, spacing } from "@/design-system/tokens";

type AsyncStateProps = PropsWithChildren<{
  loading: boolean;
  error?: string | null;
  loadingLabel?: string;
  onRetry?: () => void;
}>;

export function AsyncState({
  loading,
  error,
  loadingLabel = "Loading",
  onRetry,
  children,
}: AsyncStateProps) {
  if (loading) {
    return (
      <View accessibilityRole="progressbar" style={styles.container}>
        <ActivityIndicator color={colors.accent} />
        <Text style={styles.secondaryText}>{loadingLabel}</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View accessibilityRole="alert" style={styles.container}>
        <Text style={styles.errorText}>{error}</Text>
        {onRetry ? (
          <Pressable
            accessibilityRole="button"
            onPress={onRetry}
            style={({ pressed }) => [
              styles.retryButton,
              pressed && styles.retryButtonPressed,
            ]}
          >
            <Text style={styles.retryLabel}>Try again</Text>
          </Pressable>
        ) : null}
      </View>
    );
  }

  return children;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    padding: spacing.lg,
  },
  secondaryText: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  errorText: {
    color: colors.text,
    fontSize: 15,
    textAlign: "center",
  },
  retryButton: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    borderRadius: 10,
    backgroundColor: colors.accentSoft,
  },
  retryButtonPressed: {
    opacity: 0.75,
  },
  retryLabel: {
    color: colors.accent,
    fontSize: 14,
    fontWeight: "700",
  },
});
