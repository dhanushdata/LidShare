import { ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { colors, spacing } from "@/theme/tokens";

export default function NotificationsRoute() {
  return (
    <ScrollView contentContainerStyle={styles.scrollContent} style={styles.scroll}>
      <View style={styles.content}>
        <View style={styles.heading}>
          <Text style={styles.eyebrow}>STAY IN THE LOOP</Text>
          <Text accessibilityRole="header" style={styles.title}>Notifications</Text>
          <Text style={styles.description}>
            A quiet place for the people and moments finding their way back to you.
          </Text>
        </View>

        <View accessibilityRole="summary" style={styles.emptyCard}>
          <View style={styles.iconCircle}>
            <MaterialIcons color={colors.accent} name="notifications-none" size={24} />
          </View>
          <Text style={styles.emptyTitle}>Nothing new for now</Text>
          <Text style={styles.emptyDescription}>
            When someone follows you or appreciates something you shared, you'll find it here.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xl,
  },
  content: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    gap: spacing.xl,
  },
  heading: {
    gap: spacing.sm,
  },
  eyebrow: {
    color: colors.accent,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.8,
  },
  title: {
    color: colors.text,
    fontSize: 36,
    fontWeight: "700",
    letterSpacing: -1,
  },
  description: {
    color: colors.textSecondary,
    fontSize: 15,
    lineHeight: 23,
    maxWidth: 500,
  },
  emptyCard: {
    minHeight: 280,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    backgroundColor: colors.surface,
  },
  iconCircle: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 26,
    backgroundColor: colors.accentSoft,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },
  emptyDescription: {
    maxWidth: 350,
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 21,
    textAlign: "center",
  },
});
