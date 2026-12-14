import { useRef } from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { theme } from "@/theme/theme";

type FilterPillProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

export function FilterPill({ label, selected, onPress }: FilterPillProps) {
  const scale = useRef(new Animated.Value(theme.motion.visibleOpacity)).current;

  function animateTo(value: number) {
    Animated.spring(scale, {
      toValue: value,
      ...theme.motion.pressSpring,
      useNativeDriver: true,
    }).start();
  }

  const contents = (
    <View style={[styles.inner, selected && styles.selectedInner]}>
      <Text style={[styles.label, selected && styles.selectedLabel]}>{label}</Text>
    </View>
  );

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected }}
        onPress={onPress}
        onPressIn={() => animateTo(theme.motion.pressScale)}
        onPressOut={() => animateTo(theme.motion.visibleOpacity)}
        style={styles.pressable}
      >
        {selected ? (
          <LinearGradient
            colors={theme.colors.gradient}
            end={theme.layout.gradientEnd}
            start={theme.layout.gradientStart}
            style={styles.gradientRing}
          >
            {contents}
          </LinearGradient>
        ) : (
          <View style={[styles.inactive, styles.inner]}>{contents.props.children}</View>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  pressable: {
    borderRadius: theme.radius.full,
  },
  gradientRing: {
    padding: theme.border.width,
    borderRadius: theme.radius.full,
  },
  inactive: {
    borderWidth: theme.border.width,
    borderColor: theme.colors.border,
  },
  inner: {
    minHeight: theme.layout.filterHeight,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface,
  },
  selectedInner: {
    backgroundColor: theme.colors.bg,
  },
  label: {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.caption,
    fontWeight: theme.typography.weight.medium,
  },
  selectedLabel: {
    color: theme.colors.text,
    fontFamily: theme.typography.family.semiBold,
    fontWeight: theme.typography.weight.semiBold,
  },
});
