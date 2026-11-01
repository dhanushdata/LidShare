import { Link } from "expo-router";
import { ScreenPlaceholder } from "@/components/ScreenPlaceholder";
import { colors } from "@/theme/tokens";
import { StyleSheet, Text, View } from "react-native";

export default function RegisterRoute() {
  return (
    <View style={styles.container}>
      <ScreenPlaceholder
        title="Create your account"
        description="Registration interactions will be added in a later phase."
      />
      <Link href="/login" style={styles.link}>
        <Text style={styles.linkText}>Back to log in</Text>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  link: {
    alignSelf: "center",
    marginBottom: 32,
  },
  linkText: {
    color: colors.accent,
    fontSize: 15,
    fontWeight: "600",
  },
});
