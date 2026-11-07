import {
  creatorSchema,
  feedContentSchema,
} from "@/schemas/content";
import { SHARE_LIFETIME_MS } from "@/utils/content-constants";
import type { Creator, FeedContent } from "@/types/content";

type PrototypeAuthor = {
  username?: string;
  display_name?: string;
  name?: string;
  avatar?: string;
  bio?: string;
};

export type PrototypePost = {
  id: string | number;
  type: "share" | "lid" | "long-lid" | "long_lid";
  author: string | PrototypeAuthor;
  username?: string;
  avatar?: string;
  timestamp?: Date | string;
  created_at?: Date | string;
  text?: string;
  caption?: string;
  title?: string;
  description?: string;
  summary?: string;
  image?: string | null;
  media_url?: string;
  media_type?: "image" | "video";
  video_url?: string;
  thumbnail_url?: string;
  thumbnail?: string;
  duration?: number | string;
  likes?: number | null;
  comments?: number | null;
  shares?: number | null;
  views?: number | null;
  liked?: boolean;
  is_liked?: boolean;
  stats?: {
    likes?: number | null;
    comments?: number | null;
    shares?: number | null;
    views?: number | null;
  };
  demoPreview?: boolean;
};

export type AdaptedPrototypePost = {
  content: FeedContent;
  creator: Creator;
};

function toIsoTimestamp(value: Date | string | undefined, field: string) {
  if (value === undefined) {
    throw new Error(`Prototype post is missing ${field}.`);
  }

  const timestamp = value instanceof Date ? value.getTime() : Date.parse(value);
  if (!Number.isFinite(timestamp)) {
    throw new Error(`Prototype post has an invalid ${field} timestamp.`);
  }

  return new Date(timestamp).toISOString();
}

function parseDuration(value: number | string | undefined) {
  if (typeof value === "number") {
    return Number.isFinite(value) && value > 0 ? value : undefined;
  }
  if (typeof value !== "string") {
    return undefined;
  }

  const trimmed = value.trim();
  if (/^\d+(?:\.\d+)?$/.test(trimmed)) {
    const seconds = Number(trimmed);
    return seconds > 0 ? seconds : undefined;
  }

  const match = /^(\d+):([0-5]\d)$/.exec(trimmed);
  if (!match) {
    return undefined;
  }

  const seconds = Number(match[1]) * 60 + Number(match[2]);
  return seconds > 0 ? seconds : undefined;
}

function normalizeCreator(post: PrototypePost) {
  const author = typeof post.author === "string" ? {} : post.author;
  const username = (author.username || post.username || "").replace(/^@/, "");
  const displayName = typeof post.author === "string"
    ? post.author
    : author.display_name || author.name;

  if (!username || !displayName) {
    throw new Error(`Prototype post ${post.id} is missing creator identity.`);
  }

  return creatorSchema.parse({
    id: username.toLocaleLowerCase(),
    username,
    displayName,
    avatarUri: author.avatar || post.avatar || null,
    ...(author.bio === undefined ? {} : { bio: author.bio }),
  });
}

function normalizeStats(post: PrototypePost) {
  return {
    likes: post.stats?.likes ?? post.likes ?? null,
    comments: post.stats?.comments ?? post.comments ?? null,
    shares: post.stats?.shares ?? post.shares ?? null,
    views: post.stats?.views ?? post.views ?? null,
  };
}

function normalizeMedia(post: PrototypePost, kind: PrototypePost["type"]) {
  const videoUri = post.video_url ||
    (post.media_type === "video" ? post.media_url : undefined);
  const imageUri = post.image || post.thumbnail_url || post.thumbnail ||
    (post.media_type === "image" ? post.media_url : undefined);
  const previewUri = post.thumbnail_url || post.thumbnail || post.image || undefined;

  if (videoUri) {
    const durationSeconds = parseDuration(post.duration);
    return {
      kind: "video" as const,
      uri: videoUri,
      role: "content" as const,
      ...(previewUri ? { thumbnailUri: previewUri } : {}),
      ...(durationSeconds === undefined ? {} : { durationSeconds }),
    };
  }

  if (!imageUri) {
    return null;
  }

  return {
    kind: "image" as const,
    uri: imageUri,
    role: kind === "share" ? "content" as const : "preview" as const,
    ...(kind !== "share" && previewUri ? { thumbnailUri: previewUri } : {}),
  };
}

export function adaptPrototypePost(post: PrototypePost): AdaptedPrototypePost {
  const creator = normalizeCreator(post);
  const createdAt = toIsoTimestamp(post.created_at || post.timestamp, "creation");
  const kind = post.type === "long_lid" ? "long-lid" : post.type;
  const durationSeconds = parseDuration(post.duration);
  const media = normalizeMedia(post, kind);
  const base = {
    id: String(post.id),
    creatorId: creator.id,
    caption: kind === "long-lid" ? post.caption || "" : post.caption ?? post.text ?? "",
    media,
    createdAt,
    stats: normalizeStats(post),
    interactions: {
      liked: post.liked ?? post.is_liked ?? false,
    },
  };

  let content: FeedContent;
  if (kind === "share") {
    content = feedContentSchema.parse({
      ...base,
      kind,
      expiresAt: new Date(Date.parse(createdAt) + SHARE_LIFETIME_MS).toISOString(),
    });
  } else if (kind === "lid") {
    content = feedContentSchema.parse({
      ...base,
      kind,
      ...(durationSeconds === undefined ? {} : { durationSeconds }),
    });
  } else {
    const title = post.title || post.text || post.caption;
    if (!title) {
      throw new Error(`Prototype Long Lid ${post.id} is missing a title.`);
    }

    content = feedContentSchema.parse({
      ...base,
      kind,
      title,
      ...(post.description || post.summary
        ? { description: post.description || post.summary }
        : {}),
      ...(durationSeconds === undefined ? {} : { durationSeconds }),
      previewOnly: post.demoPreview === true || media?.kind !== "video",
    });
  }

  return { content, creator };
}
