import type { Comment, Post } from "@/types/dashboard";

const minutesAgo = (minutes: number) =>
  new Date(Date.now() - minutes * 60_000).toISOString();

const hoursAgo = (hours: number) =>
  new Date(Date.now() - hours * 60 * 60_000).toISOString();

function comment(
  id: string,
  username: string,
  content: string,
  ageMinutes: number,
  likeCount: number,
): Comment {
  return {
    id,
    author: { username, avatarUrl: "" },
    content,
    createdAt: minutesAgo(ageMinutes),
    likeCount,
    likedByMe: false,
  };
}

// Local-only fixtures for the Expo dashboard; this service makes no requests.
export const mockDashboardPosts: readonly Post[] = [
  {
    id: "share-morning-light",
    author: { username: "alexchen", avatarUrl: "" },
    content: "Coffee tastes better when you brew it while watching the sun rise. That's science.",
    createdAt: minutesAgo(15),
    likeCount: 890,
    likedByMe: false,
    commentCount: 3,
    format: "share",
    artwork: "coffee",
    following: true,
    viewCount: 5_200,
    comments: [
      comment("coffee-c1", "mayap", "This is the kind of morning I want more of.", 34, 12),
      comment("coffee-c2", "devon_films", "The first light makes everything better.", 48, 7),
      comment("coffee-c3", "sarah_codes", "Confirmed. Very scientific.", 73, 4),
    ],
  },
  {
    id: "lid-first-light",
    author: { username: "devon_films", avatarUrl: "" },
    content: "A few seconds before the city wakes up. Shot on my walk home.",
    createdAt: minutesAgo(52),
    likeCount: 1_800,
    likedByMe: false,
    commentCount: 2,
    format: "lid",
    artwork: "horizon",
    following: true,
    viewCount: 8_900,
    comments: [
      comment("light-c1", "alexchen", "You can almost hear the quiet.", 61, 20),
      comment("light-c2", "lisawong", "That color in the sky!", 95, 9),
    ],
  },
  {
    id: "long-lid-ceramics",
    author: { username: "mayap", avatarUrl: "" },
    content: "Inside a small ceramic studio - a slow afternoon with the people who make it.",
    createdAt: minutesAgo(96),
    likeCount: 3_200,
    likedByMe: false,
    commentCount: 4,
    format: "long-lid",
    artwork: "studio",
    following: false,
    viewCount: 18_900,
    comments: [
      comment("studio-c1", "jbell", "Please make a full series about the process.", 108, 16),
      comment("studio-c2", "sarah_codes", "The details are so calming.", 134, 11),
      comment("studio-c3", "alexchen", "Loved the ending.", 176, 5),
      comment("studio-c4", "devon_films", "A lovely watch.", 211, 3),
    ],
  },
  {
    id: "share-greenhouse",
    author: { username: "lisawong", avatarUrl: "" },
    content: "Rain on the greenhouse glass, and nowhere else I need to be.",
    createdAt: minutesAgo(181),
    likeCount: 1_200,
    likedByMe: false,
    commentCount: 2,
    format: "share",
    artwork: "botanical",
    following: true,
    viewCount: 6_800,
    comments: [
      comment("green-c1", "mayap", "A perfect little pause.", 203, 8),
      comment("green-c2", "jbell", "Saving this feeling for later.", 239, 5),
    ],
  },
  {
    id: "lid-night-walk",
    author: { username: "jbell", avatarUrl: "" },
    content: "The long way home, after the last train.",
    createdAt: hoursAgo(5),
    likeCount: 567,
    likedByMe: false,
    commentCount: 3,
    format: "lid",
    artwork: "night",
    following: false,
    viewCount: 3_400,
    comments: [
      comment("night-c1", "alexchen", "This feels like the last scene of a film.", 310, 10),
      comment("night-c2", "lisawong", "I know this exact kind of night.", 341, 7),
      comment("night-c3", "devon_films", "Beautiful framing.", 379, 2),
    ],
  },
];
