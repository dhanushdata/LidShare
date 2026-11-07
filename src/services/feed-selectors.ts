import type { FeedAudience, FeedContent, FeedSort } from "@/types/content";

function createdTime(content: FeedContent) {
  return Date.parse(content.createdAt);
}

function compareNewest(first: FeedContent, second: FeedContent) {
  const byDate = createdTime(second) - createdTime(first);
  return byDate || first.id.localeCompare(second.id);
}

export function sortFeed(
  content: readonly FeedContent[],
  sortBy: FeedSort,
): FeedContent[] {
  return [...content].sort((first, second) => {
    if (sortBy === "trending") {
      const byLikes = (second.stats.likes ?? -1) - (first.stats.likes ?? -1);
      return byLikes || compareNewest(first, second);
    }

    if (sortBy === "most-viewed") {
      const byViews = (second.stats.views ?? -1) - (first.stats.views ?? -1);
      return byViews || compareNewest(first, second);
    }

    return compareNewest(first, second);
  });
}

export function filterFeed(
  content: readonly FeedContent[],
  audience: FeedAudience,
  followingCreatorIds: ReadonlySet<string>,
): FeedContent[] {
  // The mock For You feed excludes followed creators; it does not simulate recommendations.
  return content.filter(item => {
    const isFollowing = followingCreatorIds.has(item.creatorId);
    return audience === "following" ? isFollowing : !isFollowing;
  });
}

export function selectFeed(
  content: readonly FeedContent[],
  audience: FeedAudience,
  sortBy: FeedSort,
  followingCreatorIds: ReadonlySet<string>,
): FeedContent[] {
  return sortFeed(filterFeed(content, audience, followingCreatorIds), sortBy);
}
