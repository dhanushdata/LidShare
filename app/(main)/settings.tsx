import { useState } from "react";
import { ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { colors, spacing } from "@/theme/tokens";

export default function SettingsRoute() {
  const [updatesEnabled, setUpdatesEnabled] = useState(true);
  const [expiryReminderEnabled, setExpiryReminderEnabled] = useState(false);

  return (
    <ScrollView contentContainerStyle={styles.scrollContent} style={styles.scroll}>
      <View style={styles.content}>
        <View style={styles.heading}>
          <Text style={styles.eyebrow}>MAKE IT FEEL LIKE YOURS</Text>
          <Text accessibilityRole="header" style={styles.title}>Settings</Text>
          <Text style={styles.description}>
            A few thoughtful choices for how LidShare fits into your day.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>YOUR EXPERIENCE</Text>
          <View style={styles.settingCard}>
            <SettingRow
              title="Community activity"
              description="A heads-up when someone follows or appreciates your work."
              value={updatesEnabled}
              onValueChange={setUpdatesEnabled}
            />
            <View style={styles.divider} />
            <SettingRow
              title="Share reminders"
              description="A gentle reminder before one of your Shares fades away."
              value={expiryReminderEnabled}
              onValueChange={setExpiryReminderEnabled}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>ABOUT LIDSHARE</Text>
          <View style={styles.aboutCard}>
            <View style={styles.aboutIcon}>
              <MaterialIcons color={colors.accent} name="schedule" size={19} />
            </View>
            <View style={styles.aboutCopy}>
              <Text style={styles.aboutTitle}>Built around the moment</Text>
              <Text style={styles.aboutDescription}>
                Shares last 24 hours. Lids are short videos. Long Lids are for the longer story.
              </Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

function SettingRow({
  title,
  description,
  value,
  onValueChange,
}: {
  title: string;
  description: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}) {
  return (
    <View style={styles.settingRow}>
      <View style={styles.settingCopy}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingDescription}>{description}</Text>
      </View>
      <Switch
        accessibilityLabel={title}
        onValueChange={onValueChange}
        thumbColor={value ? "#FFFFFF" : "#B8BDC5"}
        trackColor={{ false: "#333943", true: colors.accent }}
        value={value}
      />
    </View>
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
  section: {
    gap: spacing.sm,
  },
  sectionLabel: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.4,
  },
  settingCard: {
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    backgroundColor: colors.surface,
  },
  settingRow: {
    minHeight: 86,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  settingCopy: {
    flex: 1,
    gap: 5,
  },
  settingTitle: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "700",
  },
  settingDescription: {
    color: colors.textMuted,
    fontSize: 11,
    lineHeight: 16,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
  },
  aboutCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    backgroundColor: colors.surface,
  },
  aboutIcon: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: colors.accentSoft,
  },
  aboutCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  aboutTitle: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "700",
  },
  aboutDescription: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
});
