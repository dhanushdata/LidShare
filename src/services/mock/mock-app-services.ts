import {
  contentInteractionsSchema,
  creatorSchema,
  feedContentSchema,
  followInteractionResultSchema,
  likeInteractionResultSchema,
  shareSchema,
  toggleFollowInputSchema,
  toggleLikeInputSchema,
} from "@/schemas/content";
import {
  mockCreators,
  mockFollowingCreatorIds,
  mockHomeFeed,
  mockLongLidPreviews,
} from "@/mocks/content";
import type { AppServices } from "@/services/contracts/app-services";
import { selectFeed, sortFeed } from "@/services/feed-selectors";
import type { ContentInteractions, FeedContent } from "@/types/content";
import { calculateShareExpiry } from "@/utils/share-expiry";

type MockInteractionState = {
  interactions: ContentInteractions;
  likesCount: number | null;
};

type MockAppServiceOptions = {
  now?: () => number;
};

const allContent: readonly FeedContent[] = [
  ...mockHomeFeed,
  ...mockLongLidPreviews,
].map(item => feedContentSchema.parse(item));

export function createMockAppServices(
  options: MockAppServiceOptions = {},
): AppServices {
  const now = options.now ?? Date.now;
  const followingCreatorIds = new Set(mockFollowingCreatorIds);
  // Interaction state exists only in this process and is never persisted remotely.
  const interactionState = new Map<string, MockInteractionState>(
    allContent.map(item => [
      item.id,
      {
        interactions: contentInteractionsSchema.parse(item.interactions),
        likesCount: item.stats.likes,
      },
    ]),
  );

  function getCurrentContent(contentId: string) {
    const item = allContent.find(content => content.id === contentId);
    if (!item) {
      throw new Error(`Mock content "${contentId}" was not found.`);
    }

    return item;
  }

  function isActiveShare(item: FeedContent, currentTime: number) {
    return item.kind !== "share" ||
      calculateShareExpiry(item.createdAt, currentTime).status === "active";
  }

  function withCurrentInteraction(item: FeedContent): FeedContent {
    const current = interactionState.get(item.id);
    if (!current) {
      throw new Error(`Mock interaction state for "${item.id}" was not found.`);
    }

    return feedContentSchema.parse({
      ...item,
      stats: {
        ...item.stats,
        likes: current.likesCount,
      },
      interactions: current.interactions,
    });
  }

  return {
    feed: {
      async getHomeFeed({ audience, sortBy }) {
        const currentTime = now();
        const activeContent = mockHomeFeed.filter(item =>
          isActiveShare(item, currentTime),
        );
        return selectFeed(
          activeContent,
          audience,
          sortBy,
          followingCreatorIds,
        ).map(withCurrentInteraction);
      },
      async getShares(sortBy) {
        const currentTime = now();
        const activeShares = mockHomeFeed.filter(
          (item): item is Extract<FeedContent, { kind: "share" }> =>
            item.kind === "share" && isActiveShare(item, currentTime),
        );
        return sortFeed(activeShares, sortBy).map(item =>
          shareSchema.parse(withCurrentInteraction(item)),
        );
      },
    },
    profiles: {
      async getCreatorById(creatorId) {
        const creator = mockCreators.find(item => item.id === creatorId);
        return creator ? creatorSchema.parse(creator) : null;
      },
    },
    interactions: {
      async toggleLike(input) {
        const { contentId } = toggleLikeInputSchema.parse(input);
        getCurrentContent(contentId);
        const current = interactionState.get(contentId);
        if (!current) {
          throw new Error(`Mock interaction state for "${contentId}" was not found.`);
        }

        const liked = !current.interactions.liked;
        const likesCount = current.likesCount === null
          ? null
          : Math.max(0, current.likesCount + (liked ? 1 : -1));
        interactionState.set(contentId, {
          interactions: contentInteractionsSchema.parse({ liked }),
          likesCount,
        });

        return likeInteractionResultSchema.parse({
          contentId,
          liked,
          likesCount,
        });
      },
      async toggleFollow(input) {
        const { creatorId } = toggleFollowInputSchema.parse(input);
        if (!mockCreators.some(creator => creator.id === creatorId)) {
          throw new Error(`Mock creator "${creatorId}" was not found.`);
        }

        const following = !followingCreatorIds.has(creatorId);
        if (following) {
          followingCreatorIds.add(creatorId);
        } else {
          followingCreatorIds.delete(creatorId);
        }

        return followInteractionResultSchema.parse({
          creatorId,
          following,
        });
      },
    },
  };
}

export const mockAppServices = createMockAppServices();
