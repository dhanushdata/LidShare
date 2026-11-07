import { useState } from "react";
import { StyleSheet, View } from "react-native";
import {
  FeedFilter,
  FeedScreen,
} from "@/components/feed/FeedScreen";
import { useHomeFeed } from "@/features/home/useHomeFeed";
import type { FeedAudience, FeedSort } from "@/types/content";
import { colors, spacing } from "@/theme/tokens";

export default function HomeRoute() {
  const [audience, setAudience] = useState<FeedAudience>("for-you");
  const [sortBy, setSortBy] = useState<FeedSort>("newest");
  const { data, isPending, isError, refetch } = useHomeFeed({
    audience,
    sortBy,
  });

  return (
    <FeedScreen
      title="Home Feed"
      description="Discover updates from the LidShare community."
      items={data}
      loading={isPending}
      error={isError ? "The Home Feed could not be loaded." : null}
      onRetry={() => {
        void refetch();
      }}
      emptyTitle="Your feed is quiet"
      emptyDescription="There are no posts for this feed yet."
      controls={
        <View style={styles.controls}>
          <View style={styles.filterRow} accessibilityLabel="Feed audience">
            <FeedFilter
              label="For You"
              selected={audience === "for-you"}
              onPress={() => setAudience("for-you")}
            />
            <FeedFilter
              label="Following"
              selected={audience === "following"}
              onPress={() => setAudience("following")}
            />
          </View>
          <View style={styles.filterRow} accessibilityLabel="Sort feed">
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
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  controls: {
    gap: spacing.sm,
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
});
