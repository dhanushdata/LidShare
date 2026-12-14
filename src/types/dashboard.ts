export type PostFormat = "share" | "lid" | "long-lid";

export interface Comment {
  id: string;
  author: {
    username: string;
    avatarUrl: string;
  };
  content: string;
  createdAt: string;
  likeCount: number;
  likedByMe: boolean;
}

export interface Post {
  id: string;
  author: {
    username: string;
    avatarUrl: string;
  };
  content: string;
  imageUrl?: string;
  createdAt: string;
  likeCount: number;
  likedByMe: boolean;
  commentCount: number;
  comments: Comment[];
  format: PostFormat;
  artwork: "horizon" | "coffee" | "studio" | "botanical" | "night";
  following: boolean;
  viewCount: number;
}
