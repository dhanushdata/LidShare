import { Link } from "expo-router";
import { ScreenPlaceholder } from "@/components/ScreenPlaceholder";
import { colors } from "@/theme/tokens";
import { StyleSheet, Text, View } from "react-native";

export default function LoginRoute() {
  return (
    <View style={styles.container}>
      <ScreenPlaceholder
        title="Log in"
        description="Login interactions will be added in a later phase."
      />
      <Link href="/register" style={styles.link}>
        <Text style={styles.linkText}>Create an account</Text>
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
