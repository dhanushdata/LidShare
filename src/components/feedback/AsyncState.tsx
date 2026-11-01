import type { PropsWithChildren } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { colors, spacing } from "@/design-system/tokens";

type AsyncStateProps = PropsWithChildren<{
  loading: boolean;
  error?: string | null;
  loadingLabel?: string;
}>;

export function AsyncState({
  loading,
  error,
  loadingLabel = "Loading",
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
});
