import { userProfileSchema } from "@/schemas/content";

export const mockProfiles = [
  userProfileSchema.parse({
    id: "demo",
    username: "username",
    displayName: "Your Name",
    bio: "Your bio will appear here.",
    avatarUri: null,
  }),
] as const;
