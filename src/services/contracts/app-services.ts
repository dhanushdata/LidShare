import type {
  Lid,
  LongLid,
  Notification,
  Share,
  UserProfile,
} from "@/types/content";

export interface ContentService {
  listLids(): Promise<readonly Lid[]>;
  listLongLids(): Promise<readonly LongLid[]>;
  listShares(): Promise<readonly Share[]>;
}

export interface ProfileService {
  getById(userId: string): Promise<UserProfile | null>;
}

export interface NotificationService {
  list(): Promise<readonly Notification[]>;
}

export interface AppServices {
  content: ContentService;
  profiles: ProfileService;
  notifications: NotificationService;
}
