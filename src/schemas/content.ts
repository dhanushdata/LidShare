import { z } from "zod";
import { SHARE_LIFETIME_MS } from "@/utils/content-constants";

export const mediaMetadataSchema = z
  .object({
    kind: z.enum(["image", "video"]),
    uri: z.string().min(1),
    role: z.enum(["content", "preview"]),
    thumbnailUri: z.string().min(1).optional(),
    mimeType: z.string().min(1).optional(),
    width: z.number().int().positive().optional(),
    height: z.number().int().positive().optional(),
    durationSeconds: z.number().positive().optional(),
  })
  .superRefine((media, context) => {
    if (media.kind === "image" && media.durationSeconds !== undefined) {
      context.addIssue({
        code: "custom",
        message: "Image media cannot have a video duration.",
        path: ["durationSeconds"],
      });
    }
  });

export const creatorSchema = z.object({
  id: z.string().min(1),
  username: z.string().min(1).regex(/^[^@]/),
  displayName: z.string().min(1),
  avatarUri: z.string().min(1).nullable(),
  bio: z.string().optional(),
});

export const userProfileSchema = creatorSchema;

export const contentStatsSchema = z.object({
  likes: z.number().int().nonnegative().nullable(),
  comments: z.number().int().nonnegative().nullable(),
  shares: z.number().int().nonnegative().nullable(),
  views: z.number().int().nonnegative().nullable(),
});

export const contentInteractionsSchema = z.object({
  liked: z.boolean(),
});

export const toggleLikeInputSchema = z.object({
  contentId: z.string().min(1),
});

export const toggleFollowInputSchema = z.object({
  creatorId: z.string().min(1),
});

export const likeInteractionResultSchema = z.object({
  contentId: z.string().min(1),
  liked: z.boolean(),
  likesCount: z.number().int().nonnegative().nullable(),
});

export const followInteractionResultSchema = z.object({
  creatorId: z.string().min(1),
  following: z.boolean(),
});

const contentBaseSchema = z.object({
  id: z.string().min(1),
  creatorId: z.string().min(1),
  caption: z.string(),
  media: mediaMetadataSchema.nullable(),
  createdAt: z.iso.datetime(),
  stats: contentStatsSchema,
  interactions: contentInteractionsSchema,
});

export const lidSchema = contentBaseSchema.extend({
  kind: z.literal("lid"),
  durationSeconds: z.number().positive().optional(),
});

export const longLidSchema = contentBaseSchema
  .extend({
    kind: z.literal("long-lid"),
    title: z.string().min(1),
    description: z.string().optional(),
    durationSeconds: z.number().positive().optional(),
    previewOnly: z.boolean(),
  })
  .superRefine((longLid, context) => {
    if (!longLid.previewOnly && longLid.media?.kind !== "video") {
      context.addIssue({
        code: "custom",
        message: "A Long Lid without video media must be marked preview-only.",
        path: ["previewOnly"],
      });
    }
  });

export const shareSchema = contentBaseSchema
  .extend({
    kind: z.literal("share"),
    expiresAt: z.iso.datetime(),
  })
  .superRefine((share, context) => {
    const createdAt = Date.parse(share.createdAt);
    const expiresAt = Date.parse(share.expiresAt);

    if (expiresAt - createdAt !== SHARE_LIFETIME_MS) {
      context.addIssue({
        code: "custom",
        message: "A Share must expire exactly 24 hours after creation.",
        path: ["expiresAt"],
      });
    }
  });

export const feedContentSchema = z.discriminatedUnion("kind", [
  lidSchema,
  longLidSchema,
  shareSchema,
]);

export const notificationSchema = z.object({
  id: z.string().min(1),
  actorId: z.string().min(1),
  kind: z.enum(["like", "comment", "follow"]),
  createdAt: z.iso.datetime(),
  read: z.boolean(),
});
