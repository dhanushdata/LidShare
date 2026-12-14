import { useRef, type PropsWithChildren, type ReactNode } from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { theme } from "@/theme/theme";

type GradientButtonProps = PropsWithChildren<{
  onPress: () => void;
  icon?: ReactNode;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}>;

export function GradientButton({
  children,
  onPress,
  icon,
  disabled = false,
  style,
}: GradientButtonProps) {
  const scale = useRef(new Animated.Value(theme.motion.visibleOpacity)).current;

  function animateTo(value: number) {
    Animated.spring(scale, {
      toValue: disabled ? theme.motion.visibleOpacity : value,
      ...theme.motion.pressSpring,
      useNativeDriver: true,
    }).start();
  }

  return (
    <Animated.View style={[styles.shadow, style, { transform: [{ scale }] }]}>
      <Pressable
        accessibilityRole="button"
        disabled={disabled}
        onPress={onPress}
        onPressIn={() => animateTo(theme.motion.pressScale)}
        onPressOut={() => animateTo(theme.motion.visibleOpacity)}
        style={styles.pressable}
      >
        <LinearGradient
          colors={theme.colors.gradient}
          end={theme.layout.gradientEnd}
          start={theme.layout.gradientStart}
          style={[styles.gradient, disabled && styles.disabled]}
        >
          {icon}
          <Text style={styles.label}>{children}</Text>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  shadow: {
    alignSelf: "flex-start",
    borderRadius: theme.radius.full,
    shadowColor: theme.effects.buttonShadow.color,
    shadowOpacity: theme.effects.buttonShadow.opacity,
    shadowRadius: theme.effects.buttonShadow.radius,
    shadowOffset: {
      width: theme.effects.buttonShadow.offsetX,
      height: theme.effects.buttonShadow.offsetY,
    },
    elevation: theme.effects.buttonShadow.elevation,
  },
  pressable: {
    borderRadius: theme.radius.full,
  },
  gradient: {
    minHeight: theme.layout.buttonHeight,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radius.full,
  },
  disabled: {
    opacity: theme.effects.disabledOpacity,
  },
  label: {
    color: theme.colors.white,
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.body,
    fontWeight: theme.typography.weight.semiBold,
  },
});
