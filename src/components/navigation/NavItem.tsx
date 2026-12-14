import type { LucideIcon } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { theme } from "@/theme/theme";

type NavItemProps = {
  active: boolean;
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  vertical?: boolean;
};

export function NavItem({
  active,
  icon: Icon,
  label,
  onPress,
  vertical = false,
}: NavItemProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.item,
        vertical ? styles.vertical : styles.horizontal,
        active && styles.activeItem,
        pressed && styles.pressed,
      ]}
    >
      {active ? (
        <LinearGradient
          colors={theme.colors.gradientWash}
          end={theme.layout.gradientEnd}
          start={theme.layout.gradientStart}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      <View style={[styles.content, vertical && styles.verticalContent]}>
        <Icon
          color={active ? theme.colors.text : theme.colors.textSecondary}
          size={theme.layout.iconSize}
          strokeWidth={theme.border.iconStrokeWidth}
        />
        <Text
          style={[
            styles.label,
            vertical && styles.verticalLabel,
            active && styles.activeLabel,
          ]}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  item: {
    overflow: "hidden",
    borderRadius: theme.radius.md,
  },
  vertical: {
    minHeight: theme.layout.navItemHeight,
    justifyContent: "center",
    paddingHorizontal: theme.spacing.md,
  },
  horizontal: {
    minWidth: theme.layout.mobileNavItemWidth,
    minHeight: theme.layout.mobileNavItemHeight,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: theme.spacing.xs,
  },
  activeItem: {
    borderWidth: theme.border.width,
    borderColor: theme.colors.border,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
  },
  verticalContent: {
    flex: 1,
  },
  label: {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.body,
    fontWeight: theme.typography.weight.medium,
  },
  verticalLabel: {
    flex: 1,
  },
  activeLabel: {
    color: theme.colors.text,
    fontFamily: theme.typography.family.semiBold,
    fontWeight: theme.typography.weight.semiBold,
  },
  pressed: {
    transform: [{ scale: theme.motion.pressScale }],
  },
});
