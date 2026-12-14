import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, View } from "react-native";
import { theme } from "@/theme/theme";

type GradientAvatarProps = {
  username: string;
  size?: number;
};

export function GradientAvatar({ username, size = theme.layout.avatarSize }: GradientAvatarProps) {
  const initial = username.trim().charAt(0).toUpperCase() || "?";

  return (
    <LinearGradient
      colors={theme.colors.gradient}
      end={theme.layout.gradientEnd}
      start={theme.layout.gradientStart}
      style={[styles.ring, { width: size, height: size, borderRadius: size / 2 }]}
    >
      <View
        style={[
          styles.avatar,
          {
            width: size - theme.layout.avatarRing * theme.border.width,
            height: size - theme.layout.avatarRing * theme.border.width,
            borderRadius: size / 2,
          },
        ]}
      >
        <Text style={styles.initial}>{initial}</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  ring: {
    alignItems: "center",
    justifyContent: "center",
  },
  avatar: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.sheet,
  },
  initial: {
    color: theme.colors.text,
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.body,
    fontWeight: theme.typography.weight.semiBold,
  },
});
