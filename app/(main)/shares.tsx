import { useState } from "react";
import { StyleSheet, View } from "react-native";
import {
  FeedFilter,
  FeedScreen,
} from "@/components/feed/FeedScreen";
import { useShares } from "@/features/shares/useShares";
import type { FeedSort } from "@/types/content";
import { spacing } from "@/theme/tokens";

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
  filters: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
});
