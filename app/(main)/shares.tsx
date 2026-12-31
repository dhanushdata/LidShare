import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import {
  FeedFilter,
  FeedScreen,
} from "@/components/feed/FeedScreen";
import { useShares } from "@/features/shares/useShares";
import type { FeedSort } from "@/types/content";
import { colors, spacing } from "@/theme/tokens";

export default function SharesRoute() {
  const [sortBy, setSortBy] = useState<FeedSort>("newest");
  const { data, isPending, isError, refetch } = useShares(sortBy);

  return (
    <FeedScreen
      title="Shares"
      description="Temporary posts are available for 24 hours."
      items={data}
      loading={isPending}
      error={isError ? "Shares could not be loaded." : null}
      onRetry={() => {
        void refetch();
      }}
      emptyTitle="No active Shares"
      emptyDescription="New Shares from the community will appear here."
      showsVerticalScrollIndicator={false}
      enableInteractions
      intro={
        <View style={styles.expiryCard}>
          <View style={styles.expiryIcon}>
            <MaterialIcons color={colors.accent} name="hourglass-empty" size={19} />
          </View>
          <View style={styles.expiryCopy}>
            <Text style={styles.expiryTitle}>A clear window</Text>
            <Text style={styles.expiryDescription}>
              Every Share is available for 24 hours, then it's gone. No archive to keep up with.
            </Text>
          </View>
          <Text style={styles.expiryNumber}>24h</Text>
        </View>
      }
      controls={
        <View style={styles.filters} accessibilityLabel="Sort Shares">
          <FeedFilter
            label="Newest"
            selected={sortBy === "newest"}
            onPress={() => setSortBy("newest")}
          />
          <FeedFilter
            label="Trending"
            selected={sortBy === "trending"}
            onPress={() => setSortBy("trending")}
          />
          <FeedFilter
            label="Most viewed"
            selected={sortBy === "most-viewed"}
            onPress={() => setSortBy("most-viewed")}
          />
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  expiryCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: "rgba(47, 155, 255, 0.2)",
    borderRadius: 18,
    backgroundColor: "#0B1520",
  },
  expiryIcon: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    backgroundColor: colors.accentSoft,
  },
  expiryCopy: {
    flex: 1,
    gap: 4,
  },
  expiryTitle: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "700",
  },
  expiryDescription: {
    color: colors.textSecondary,
    fontSize: 11,
    lineHeight: 16,
  },
  expiryNumber: {
    color: colors.accent,
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  filters: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
});
