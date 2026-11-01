import { z } from "zod";

export const userProfileSchema = z.object({
  id: z.string().min(1),
  username: z.string().min(1),
  displayName: z.string().min(1),
  bio: z.string(),
  avatarUri: z.string().nullable(),
});

const videoContentSchema = z.object({
  id: z.string().min(1),
  creatorId: z.string().min(1),
  caption: z.string(),
  mediaUri: z.string().min(1),
  createdAt: z.iso.datetime(),
});

export const lidSchema = videoContentSchema.extend({
  kind: z.literal("lid"),
  durationSeconds: z.number().positive(),
});

export const longLidSchema = videoContentSchema.extend({
  kind: z.literal("long-lid"),
  durationSeconds: z.number().positive(),
});

export const shareSchema = z.object({
  kind: z.literal("share"),
  id: z.string().min(1),
  creatorId: z.string().min(1),
  caption: z.string(),
  mediaUri: z.string().nullable(),
  createdAt: z.iso.datetime(),
  expiresAt: z.iso.datetime(),
});

export const notificationSchema = z.object({
  id: z.string().min(1),
  actorId: z.string().min(1),
  kind: z.enum(["like", "comment", "follow"]),
  createdAt: z.iso.datetime(),
  read: z.boolean(),
});
