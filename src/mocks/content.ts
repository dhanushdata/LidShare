import {
  creatorSchema,
  feedContentSchema,
  userProfileSchema,
} from "@/schemas/content";
import { adaptPrototypePost } from "@/services/adapters/prototype-content";
import {
  prototypeHomePosts,
  prototypeLongLidPreviews,
} from "@/mocks/prototype-content";
import type { Creator, FeedContent, UserProfile } from "@/types/content";

const adaptedHomePosts = prototypeHomePosts.map(adaptPrototypePost);
const adaptedLongLidPreviews = prototypeLongLidPreviews.map(adaptPrototypePost);

export const mockHomeFeed: readonly FeedContent[] = adaptedHomePosts.map(
  ({ content }) => feedContentSchema.parse(content),
);

export const mockLongLidPreviews = adaptedLongLidPreviews.map(
  ({ content }) => feedContentSchema.parse(content),
);

const creatorMap = new Map<string, Creator>();
for (const { creator } of [...adaptedHomePosts, ...adaptedLongLidPreviews]) {
  creatorMap.set(creator.id, creatorSchema.parse(creator));
}

export const mockCreators: readonly Creator[] = [...creatorMap.values()];
export const mockProfiles: readonly UserProfile[] = [
  ...mockCreators,
  userProfileSchema.parse({
    id: "demo",
    username: "username",
    displayName: "Your Name",
    bio: "Your bio will appear here...",
    avatarUri: null,
  }),
];

// Fixed local relationships demonstrate distinct For You and Following results.
export const mockFollowingCreatorIds: readonly string[] = [
  "devon_films",
  "lisawong",
];
