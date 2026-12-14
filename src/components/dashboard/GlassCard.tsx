import type { PropsWithChildren } from "react";
import { BlurView } from "expo-blur";
import type { StyleProp, ViewStyle } from "react-native";
import { StyleSheet } from "react-native";
import { theme } from "@/theme/theme";

type GlassCardProps = PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
}>;

export function GlassCard({ children, style }: GlassCardProps) {
  return (
    <BlurView
      intensity={theme.effects.blurIntensity}
      tint="dark"
      style={[styles.card, style]}
    >
      {children}
    </BlurView>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: "hidden",
    borderWidth: theme.border.width,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface,
    shadowColor: theme.effects.cardShadow.color,
    shadowOpacity: theme.effects.cardShadow.opacity,
    shadowRadius: theme.effects.cardShadow.radius,
    shadowOffset: {
      width: theme.effects.cardShadow.offsetX,
      height: theme.effects.cardShadow.offsetY,
    },
    elevation: theme.effects.cardShadow.elevation,
  },
});
