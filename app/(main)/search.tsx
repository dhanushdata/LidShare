import { useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { FeedScreen } from "@/components/feed/FeedScreen";
import { useHomeFeed } from "@/features/home/useHomeFeed";
import { colors, spacing } from "@/theme/tokens";

export default function SearchRoute() {
  const [query, setQuery] = useState("");
  const forYouFeed = useHomeFeed({
    audience: "for-you",
    sortBy: "newest",
  });
  const followingFeed = useHomeFeed({
    audience: "following",
    sortBy: "newest",
  });
  const feed = [...(forYouFeed.data ?? []), ...(followingFeed.data ?? [])];
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const results = normalizedQuery
    ? feed.filter(item => {
        const searchableText = [
          item.creatorId,
          item.caption,
          item.kind === "long-lid" ? item.title : "",
        ].join(" ").toLocaleLowerCase();
        return searchableText.includes(normalizedQuery);
      })
    : [];

  return (
    <FeedScreen
      title="Find your next moment."
      description="Search the community by creator or something you have in mind."
      items={results}
      loading={forYouFeed.isPending || followingFeed.isPending}
      error={forYouFeed.isError || followingFeed.isError ? "Search could not be loaded." : null}
      onRetry={() => {
        void forYouFeed.refetch();
        void followingFeed.refetch();
      }}
      emptyTitle={normalizedQuery ? "Nothing found just yet" : "Start with a thought"}
      emptyDescription={
        normalizedQuery
          ? "Try another name or a different phrase."
          : "Search a creator, a place, or a passing thought."
      }
      intro={
        <View style={styles.searchBox}>
          <MaterialIcons color={colors.textMuted} name="search" size={21} />
          <TextInput
            accessibilityLabel="Search LidShare"
            autoCapitalize="none"
            onChangeText={setQuery}
            placeholder="Search Lids, Shares, people..."
            placeholderTextColor={colors.textMuted}
            returnKeyType="search"
            style={styles.input}
            value={query}
          />
          {query ? (
            <Pressable
              accessibilityLabel="Clear search"
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => setQuery("")}
            >
              <MaterialIcons color={colors.textMuted} name="close" size={19} />
            </Pressable>
          ) : null}
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  searchBox: {
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    backgroundColor: colors.surface,
  },
  input: {
    flex: 1,
    color: colors.text,
    fontSize: 14,
  },
});
