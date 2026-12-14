import type { Post } from "@/types/dashboard";

export interface DashboardFeedService {
  getInitialPosts(): readonly Post[];
}
