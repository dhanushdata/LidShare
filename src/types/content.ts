import type { z } from "zod";
import type {
  lidSchema,
  longLidSchema,
  notificationSchema,
  shareSchema,
  userProfileSchema,
} from "@/schemas/content";

export type UserProfile = z.infer<typeof userProfileSchema>;
export type Lid = z.infer<typeof lidSchema>;
export type LongLid = z.infer<typeof longLidSchema>;
export type Share = z.infer<typeof shareSchema>;
export type Notification = z.infer<typeof notificationSchema>;
