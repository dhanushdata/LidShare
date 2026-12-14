import { mockDashboardPosts } from "@/mocks/dashboard-posts";
import type { DashboardFeedService } from "@/services/contracts/dashboard-feed";
import type { Post } from "@/types/dashboard";

function clonePost(post: Post): Post {
  return {
    ...post,
    author: { ...post.author },
    comments: post.comments.map(comment => ({
      ...comment,
      author: { ...comment.author },
    })),
  };
}

export const mockDashboardFeedService: DashboardFeedService = {
  getInitialPosts: () => mockDashboardPosts.map(clonePost),
};
