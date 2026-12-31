import { useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { FeedScreen } from "@/components/feed/FeedScreen";
import { mockHomeFeed, mockProfiles } from "@/mocks/content";
import { colors, spacing } from "@/theme/tokens";

export default function ProfileRoute() {
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const profile = mockProfiles.find(item => item.id === userId);
  const [following, setFollowing] = useState(false);

  if (!profile) {
    return (
      <FeedScreen
        title="Profile not found"
        description="This person may have moved on."
        items={[]}
        loading={false}
        emptyTitle="No profile here"
        emptyDescription="Check the username and try again."
      />
    );
  }

  const profileItems = mockHomeFeed.filter(item => item.creatorId === profile.id);
  const isOwnProfile = profile.id === "demo";

  return (
    <FeedScreen
      title={isOwnProfile ? "Your space" : `@${profile.username}`}
      description={isOwnProfile
        ? "A home for the moments and stories you choose to share."
        : profile.bio || "A member of the LidShare community."}
      items={profileItems}
      loading={false}
      emptyTitle={isOwnProfile ? "Your first moment starts here" : "No moments shared yet"}
      emptyDescription={isOwnProfile
        ? "Choose Create when you're ready to post a Share, Lid, or Long Lid."
        : "There's nothing on this profile just yet."}
      intro={
        <View style={styles.profileCard}>
          <View style={styles.profileTop}>
            {profile.avatarUri ? (
              <Image source={{ uri: profile.avatarUri }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarFallback}>
                <Text style={styles.avatarInitial}>{profile.displayName.slice(0, 1)}</Text>
              </View>
            )}
            <View style={styles.identity}>
              <Text style={styles.displayName}>{profile.displayName}</Text>
              <Text style={styles.username}>@{profile.username}</Text>
            </View>
            {!isOwnProfile ? (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: following }}
                onPress={() => setFollowing(value => !value)}
                style={[styles.followButton, following && styles.followingButton]}
              >
                <Text style={[styles.followText, following && styles.followingText]}>
                  {following ? "Following" : "Follow"}
                </Text>
              </Pressable>
            ) : (
              <View style={styles.ownBadge}>
                <MaterialIcons color={colors.accent} name="person-outline" size={14} />
                <Text style={styles.ownBadgeText}>YOU</Text>
              </View>
            )}
          </View>
          <View style={styles.profileStats}>
            <ProfileStat label="Moments" value={profileItems.length} />
            <View style={styles.statDivider} />
            <ProfileStat label="Format" value="3 kinds" />
            <View style={styles.statDivider} />
            <ProfileStat label="Share window" value="24h" />
          </View>
          {isOwnProfile ? (
            <View style={styles.profileActions}>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push("/upload")}
                style={({ pressed }) => [
                  styles.profileAction,
                  styles.createAction,
                  pressed && styles.actionPressed,
                ]}
              >
                <MaterialIcons
                  color={colors.background}
                  name="add-circle-outline"
                  size={19}
                />
                <Text style={[styles.profileActionText, styles.createActionText]}>
                  Create
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push("/settings")}
                style={({ pressed }) => [
                  styles.profileAction,
                  styles.settingsAction,
                  pressed && styles.actionPressed,
                ]}
              >
                <MaterialIcons
                  color={colors.textSecondary}
                  name="settings"
                  size={18}
                />
                <Text style={styles.profileActionText}>Settings</Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      }
    />
  );
}

function ProfileStat({ label, value }: { label: string; value: string | number }) {
  return (
    <View style={styles.statItem}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  profileCard: {
    gap: spacing.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    backgroundColor: colors.surface,
  },
  profileTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
  },
  avatarFallback: {
    width: 54,
    height: 54,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 27,
    backgroundColor: colors.accentSoft,
  },
  avatarInitial: {
    color: colors.accent,
    fontSize: 20,
    fontWeight: "700",
  },
  identity: {
    flex: 1,
    gap: 4,
  },
  displayName: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "700",
  },
  username: {
    color: colors.textMuted,
    fontSize: 12,
  },
  followButton: {
    minHeight: 38,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    borderRadius: 12,
    backgroundColor: colors.accent,
  },
  followingButton: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "transparent",
  },
  followText: {
    color: colors.background,
    fontSize: 12,
    fontWeight: "700",
  },
  followingText: {
    color: colors.textSecondary,
  },
  ownBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: colors.accentSoft,
  },
  ownBadgeText: {
    color: colors.accent,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  profileStats: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  statItem: {
    alignItems: "center",
    gap: 3,
  },
  statValue: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "700",
  },
  statLabel: {
    color: colors.textMuted,
    fontSize: 10,
  },
  statDivider: {
    width: StyleSheet.hairlineWidth,
    height: 27,
    backgroundColor: colors.border,
  },
  profileActions: {
    flexDirection: "row",
    gap: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  profileAction: {
    flex: 1,
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: 12,
  },
  createAction: {
    backgroundColor: colors.accent,
  },
  settingsAction: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  profileActionText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: "700",
  },
  createActionText: {
    color: colors.background,
  },
  actionPressed: {
    opacity: 0.8,
  },
});
