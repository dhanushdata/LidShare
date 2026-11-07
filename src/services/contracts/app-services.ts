import type {
  Creator,
  FeedContent,
  FeedSort,
  FollowInteractionResult,
  HomeFeedOptions,
  LikeInteractionResult,
  Share,
  ToggleFollowInput,
  ToggleLikeInput,
} from "@/types/content";

export interface FeedService {
  getHomeFeed(options: HomeFeedOptions): Promise<readonly FeedContent[]>;
  getShares(sortBy: FeedSort): Promise<readonly Share[]>;
}

export interface ProfileService {
  getCreatorById(creatorId: string): Promise<Creator | null>;
}

export interface ContentInteractionService {
  toggleLike(input: ToggleLikeInput): Promise<LikeInteractionResult>;
  toggleFollow(input: ToggleFollowInput): Promise<FollowInteractionResult>;
}

export interface AppServices {
  feed: FeedService;
  profiles: ProfileService;
  interactions: ContentInteractionService;
}
