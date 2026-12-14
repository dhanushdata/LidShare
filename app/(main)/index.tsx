import { useCallback, useMemo, useRef, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Plus, Sparkles } from "lucide-react-native";
import { CommentsSheet } from "@/components/comments/CommentsSheet";
import { FilterPill } from "@/components/dashboard/FilterPill";
import { GlassCard } from "@/components/dashboard/GlassCard";
import { GradientButton } from "@/components/dashboard/GradientButton";
import { PostCard } from "@/components/feed/PostCard";
import { useResponsiveLayout } from "@/design-system/useResponsiveLayout";
import { mockDashboardFeedService } from "@/services/mock/dashboard-feed-service";
import type { Comment, Post } from "@/types/dashboard";
import { theme } from "@/theme/theme";

const filters = ["For You", "Following", "Newest", "Trending", "Most viewed"] as const;
type DashboardFilter = (typeof filters)[number];

export default function HomeRoute() {
  const { width } = useResponsiveLayout();
  const [posts, setPosts] = useState<Post[]>(() => [
    ...mockDashboardFeedService.getInitialPosts(),
  ]);
  const [selectedFilter, setSelectedFilter] =
    useState<DashboardFilter>("For You");
  const [activePostId, setActivePostId] = useState<string | null>(null);
  const nextCommentId = useRef(0);

  const visiblePosts = useMemo(() => {
    const filtered = selectedFilter === "Following"
      ? posts.filter(post => post.following)
      : [...posts];

    switch (selectedFilter) {
      case "Trending":
        return filtered.sort((left, right) => right.likeCount - left.likeCount);
      case "Most viewed":
        return filtered.sort((left, right) => right.viewCount - left.viewCount);
      default:
        return filtered.sort(
          (left, right) =>
            Date.parse(right.createdAt) - Date.parse(left.createdAt),
        );
    }
  }, [posts, selectedFilter]);

  const activePost = posts.find(post => post.id === activePostId) ?? null;

  const toggleLike = useCallback((postId: string) => {
    setPosts(current =>
      current.map(post => {
        if (post.id !== postId) return post;
        const likedByMe = !post.likedByMe;
        return {
          ...post,
          likedByMe,
          likeCount: Math.max(0, post.likeCount + (likedByMe ? 1 : -1)),
        };
      }),
    );
  }, []);

  const addComment = useCallback((postId: string, content: string) => {
    const newComment: Comment = {
      id: `temp-comment-${Date.now().toString(36)}-${++nextCommentId.current}`,
      author: { username: "you", avatarUrl: "" },
      content,
      createdAt: new Date().toISOString(),
      likeCount: 0,
      likedByMe: false,
    };

    setPosts(current =>
      current.map(post =>
        post.id === postId
          ? {
              ...post,
              comments: [newComment, ...post.comments],
              commentCount: post.commentCount + 1,
            }
          : post,
      ),
    );
  }, []);

  const toggleCommentLike = useCallback(
    (postId: string, commentId: string) => {
      setPosts(current =>
        current.map(post => {
          if (post.id !== postId) return post;
          return {
            ...post,
            comments: post.comments.map(comment => {
              if (comment.id !== commentId) return comment;
              const likedByMe = !comment.likedByMe;
              return {
                ...comment,
                likedByMe,
                likeCount: Math.max(
                  0,
                  comment.likeCount + (likedByMe ? 1 : -1),
                ),
              };
            }),
          };
        }),
      );
    },
    [],
  );

  const horizontalPadding = width < theme.layout.mobileBreakpoint
    ? theme.spacing.md
    : theme.spacing.xl;

  return (
    <>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingHorizontal: horizontalPadding },
        ]}
        showsVerticalScrollIndicator={false}
        style={styles.scroll}
      >
        <View style={styles.content}>
          <View style={styles.pageHeading}>
            <Text style={styles.pageEyebrow}>LIDSHARE / THE FEED</Text>
            <Text accessibilityRole="header" style={styles.pageTitle}>
              A good place to begin.
            </Text>
            <Text style={styles.pageDescription}>
              A little room for what matters right now.
            </Text>
          </View>

          <HeroCard onShare={() => router.push("/upload")} />

          <View style={styles.feedSection}>
            <View style={styles.feedHeading}>
              <View>
                <Text style={styles.sectionTitle}>A little of everything</Text>
                <Text style={styles.sectionDescription}>
                  Stories, lids, and passing moments from your community.
                </Text>
              </View>
              <Text style={styles.postCount}>
                {visiblePosts.length.toString().padStart(2, "0")} POSTS
              </Text>
            </View>

            <ScrollView
              accessibilityLabel="Filter posts"
              contentContainerStyle={styles.filters}
              horizontal
              showsHorizontalScrollIndicator={false}
            >
              {filters.map(filter => (
                <FilterPill
                  key={filter}
                  label={filter}
                  onPress={() => setSelectedFilter(filter)}
                  selected={selectedFilter === filter}
                />
              ))}
            </ScrollView>

            <View style={styles.postList}>
              {visiblePosts.map((post, index) => (
                <PostCard
                  index={index}
                  key={post.id}
                  onLike={toggleLike}
                  onOpenComments={setActivePostId}
                  post={post}
                />
              ))}
            </View>
          </View>
        </View>
      </ScrollView>

      <CommentsSheet
        onAddComment={addComment}
        onClose={() => setActivePostId(null)}
        onToggleCommentLike={toggleCommentLike}
        post={activePost}
      />
    </>
  );
}

function HeroCard({ onShare }: { onShare: () => void }) {
  return (
    <GlassCard style={styles.hero}>
      <LinearGradient
        colors={theme.colors.gradientWash}
        end={theme.layout.heroGradientEnd}
        start={theme.layout.heroGradientStart}
        style={styles.heroGlow}
      />
      <View style={styles.heroCopy}>
        <View style={styles.heroEyebrow}>
          <View style={styles.heroIcon}>
            <Sparkles
              color={theme.colors.accent2}
              size={theme.layout.heroIconSize}
              strokeWidth={theme.border.iconStrokeWidth}
            />
          </View>
          <Text style={styles.heroEyebrowText}>MADE FOR RIGHT NOW</Text>
        </View>
        <Text style={styles.heroTitle}>
          Some moments are better shared in the moment.
        </Text>
        <Text style={styles.heroDescription}>
          Shares stay for 24 hours, then make room for what comes next.
        </Text>
        <GradientButton
          icon={
            <Plus
              color={theme.colors.white}
              size={theme.layout.iconSize}
              strokeWidth={theme.border.iconStrokeWidth}
            />
          }
          onPress={onShare}
          style={styles.shareButton}
        >
          Share a moment
        </GradientButton>
      </View>
      <View pointerEvents="none" style={styles.heroOrbit}>
        <View style={styles.heroOrbitInner} />
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: theme.colors.bg,
  },
  scrollContent: {
    flexGrow: 1,
    paddingVertical: theme.spacing.xl,
  },
  content: {
    width: "100%",
    maxWidth: theme.layout.contentMaxWidth,
    alignSelf: "center",
    gap: theme.spacing.xl,
  },
  pageHeading: {
    gap: theme.spacing.xs,
  },
  pageEyebrow: {
    color: theme.colors.textMuted,
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.micro,
    fontWeight: theme.typography.weight.semiBold,
    letterSpacing: theme.typography.letterSpacing.label,
  },
  pageTitle: {
    color: theme.colors.text,
    fontFamily: theme.typography.family.extraBold,
    fontSize: theme.typography.size.display,
    fontWeight: theme.typography.weight.extraBold,
    letterSpacing: theme.typography.letterSpacing.tight,
    lineHeight: theme.typography.lineHeight.display,
  },
  pageDescription: {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.body,
    fontWeight: theme.typography.weight.regular,
    lineHeight: theme.typography.lineHeight.body,
  },
  hero: {
    position: "relative",
    minHeight: theme.layout.heroMinHeight,
    justifyContent: "center",
    padding: theme.spacing.xl,
    borderRadius: theme.radius.lg,
  },
  heroGlow: {
    ...StyleSheet.absoluteFill,
    opacity: theme.effects.heroGlowOpacity,
  },
  heroCopy: {
    zIndex: theme.layers.heroCopy,
    maxWidth: theme.layout.heroCopyMaxWidth,
    gap: theme.spacing.md,
  },
  heroEyebrow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
  },
  heroIcon: {
    width: theme.layout.heroIconContainerSize,
    height: theme.layout.heroIconContainerSize,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: theme.border.width,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface,
  },
  heroEyebrowText: {
    color: theme.colors.accent2,
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.micro,
    fontWeight: theme.typography.weight.semiBold,
    letterSpacing: theme.typography.letterSpacing.label,
  },
  heroTitle: {
    color: theme.colors.text,
    fontFamily: theme.typography.family.extraBold,
    fontSize: theme.typography.size.hero,
    fontWeight: theme.typography.weight.extraBold,
    letterSpacing: theme.typography.letterSpacing.tight,
    lineHeight: theme.typography.lineHeight.hero,
  },
  heroDescription: {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.body,
    fontWeight: theme.typography.weight.regular,
    lineHeight: theme.typography.lineHeight.body,
  },
  shareButton: {
    marginTop: theme.spacing.xs,
  },
  heroOrbit: {
    position: "absolute",
    top: theme.layout.heroOrbitTop,
    right: theme.layout.heroOrbitRight,
    width: theme.layout.heroOrbitSize,
    height: theme.layout.heroOrbitSize,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: theme.border.width,
    borderColor: theme.colors.heroOrbit,
    borderRadius: theme.radius.full,
  },
  heroOrbitInner: {
    width: theme.layout.heroOrbitInnerSize,
    height: theme.layout.heroOrbitInnerSize,
    borderWidth: theme.border.width,
    borderColor: theme.colors.heroOrbit,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.heroOrbitFill,
  },
  feedSection: {
    gap: theme.spacing.lg,
  },
  feedHeading: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: theme.spacing.md,
  },
  sectionTitle: {
    color: theme.colors.text,
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.title,
    fontWeight: theme.typography.weight.bold,
    letterSpacing: theme.typography.letterSpacing.tight,
  },
  sectionDescription: {
    marginTop: theme.spacing.xxs,
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.caption,
    fontWeight: theme.typography.weight.regular,
    lineHeight: theme.typography.lineHeight.caption,
  },
  postCount: {
    color: theme.colors.textMuted,
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.micro,
    fontWeight: theme.typography.weight.semiBold,
    letterSpacing: theme.typography.letterSpacing.label,
  },
  filters: {
    flexDirection: "row",
    gap: theme.spacing.xs,
    paddingVertical: theme.spacing.xxs,
  },
  postList: {
    gap: theme.spacing.lg,
  },
});
