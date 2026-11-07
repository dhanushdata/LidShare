import type { z } from "zod";
import type {
  contentInteractionsSchema,
  contentStatsSchema,
  creatorSchema,
  feedContentSchema,
  followInteractionResultSchema,
  lidSchema,
  likeInteractionResultSchema,
  longLidSchema,
  mediaMetadataSchema,
  notificationSchema,
  shareSchema,
  toggleFollowInputSchema,
  toggleLikeInputSchema,
  userProfileSchema,
} from "@/schemas/content";

export type Creator = z.infer<typeof creatorSchema>;
export type UserProfile = z.infer<typeof userProfileSchema>;
export type MediaMetadata = z.infer<typeof mediaMetadataSchema>;
export type ContentStats = z.infer<typeof contentStatsSchema>;
export type ContentInteractions = z.infer<typeof contentInteractionsSchema>;
export type Lid = z.infer<typeof lidSchema>;
export type LongLid = z.infer<typeof longLidSchema>;
export type Share = z.infer<typeof shareSchema>;
export type FeedContent = z.infer<typeof feedContentSchema>;
export type Notification = z.infer<typeof notificationSchema>;
export type ToggleLikeInput = z.infer<typeof toggleLikeInputSchema>;
export type ToggleFollowInput = z.infer<typeof toggleFollowInputSchema>;
export type LikeInteractionResult = z.infer<typeof likeInteractionResultSchema>;
export type FollowInteractionResult = z.infer<typeof followInteractionResultSchema>;

export type FeedSort = "newest" | "trending" | "most-viewed";
export type FeedAudience = "for-you" | "following";

export type HomeFeedOptions = {
  audience: FeedAudience;
  sortBy: FeedSort;
};
