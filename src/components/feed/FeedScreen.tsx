import { useState, type ReactNode } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { Heart, MessageCircle, Send } from "lucide-react-native";
import { AsyncState } from "@/components/feedback/AsyncState";
import type { FeedContent } from "@/types/content";
import { colors, spacing } from "@/theme/tokens";
import { useResponsiveLayout } from "@/design-system/useResponsiveLayout";

type FeedScreenProps = {
  title: string;
  description: string;
  items: readonly FeedContent[] | undefined;
  loading: boolean;
  error?: string | null;
  onRetry?: () => void;
  emptyTitle: string;
  emptyDescription: string;
  controls?: ReactNode;
  intro?: ReactNode;
  showsVerticalScrollIndicator?: boolean;
  enableInteractions?: boolean;
};

export function FeedScreen({
  title,
  description,
  items,
  loading,
  error,
  onRetry,
  emptyTitle,
  emptyDescription,
  controls,
  intro,
  showsVerticalScrollIndicator = true,
  enableInteractions = false,
}: FeedScreenProps) {
  const { width } = useResponsiveLayout();
  const horizontalPadding = width < 640 ? spacing.md : spacing.xl;

  return (
    <ScrollView
      contentContainerStyle={[
        styles.scrollContent,
        { paddingHorizontal: horizontalPadding },
      ]}
      showsVerticalScrollIndicator={showsVerticalScrollIndicator}
      style={styles.scroll}
    >
      <View style={styles.content}>
        <View style={styles.heading}>
          <Text style={styles.eyebrow}>LIDSHARE</Text>
          <Text accessibilityRole="header" style={styles.title}>
            {title}
          </Text>
          <Text style={styles.description}>{description}</Text>
        </View>

        {intro}
        {controls}

        <AsyncState
          loading={loading}
          error={error}
          loadingLabel={`Loading ${title.toLowerCase()}`}
          onRetry={onRetry}
        >
          {items?.length ? (
            <View style={styles.list}>
              {items.map(item => (
                <FeedCard
                  enableInteractions={enableInteractions}
                  key={`${item.kind}-${item.id}`}
                  item={item}
                />
              ))}
            </View>
          ) : (
            <View accessibilityRole="summary" style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <MaterialIcons color={colors.accent} name="hourglass-empty" size={22} />
              </View>
              <Text style={styles.emptyTitle}>{emptyTitle}</Text>
              <Text style={styles.emptyDescription}>{emptyDescription}</Text>
            </View>
          )}
        </AsyncState>
      </View>
    </ScrollView>
  );
}

function FeedCard({
  item,
  enableInteractions,
}: {
  item: FeedContent;
  enableInteractions: boolean;
}) {
  const mediaUri = item.media?.kind === "image"
    ? item.media.uri
    : item.media?.thumbnailUri;
  const [mediaFailed, setMediaFailed] = useState(false);
  const [liked, setLiked] = useState(item.interactions.liked);
  const [likeCount, setLikeCount] = useState(item.stats.likes ?? 0);
  const [comments, setComments] = useState<{ id: string; content: string }[]>([]);
  const [commentDraft, setCommentDraft] = useState("");
  const [commentsOpen, setCommentsOpen] = useState(false);
  const title = item.kind === "long-lid" ? item.title : item.caption;
  const kindLabel = item.kind === "long-lid"
    ? "LONG LID"
    : item.kind === "lid"
      ? "LID"
      : "SHARE";

  function submitComment() {
    const content = commentDraft.trim();
    if (!content) return;
    setComments(current => [
      { id: `comment-${Date.now().toString(36)}`, content },
      ...current,
    ]);
    setCommentDraft("");
  }

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <CreatorAvatar creatorId={item.creatorId} />
        <View style={styles.creatorDetails}>
          <Text style={styles.creatorName}>{formatUsername(item.creatorId)}</Text>
          <Text style={styles.createdAt}>{formatRelativeTime(item.createdAt)}</Text>
        </View>
        <View style={[styles.kindPill, item.kind === "share" && styles.sharePill]}>
          <View style={[styles.kindDot, item.kind === "share" && styles.shareDot]} />
          <Text style={styles.kindLabel}>{kindLabel}</Text>
        </View>
      </View>

      {title ? <Text style={styles.caption}>{title}</Text> : null}

      {mediaUri && !mediaFailed ? (
        <Image
          accessibilityLabel={`${kindLabel} media`}
          onError={() => setMediaFailed(true)}
          resizeMode="cover"
          source={{ uri: mediaUri }}
          style={[
            styles.media,
            item.kind === "lid" ? styles.portraitMedia : styles.landscapeMedia,
          ]}
        />
      ) : item.media || item.kind === "long-lid" ? (
        <View
          accessibilityLabel="Media preview unavailable"
          style={[
            styles.mediaFallback,
            item.kind === "lid" ? styles.portraitMedia : styles.landscapeMedia,
          ]}
        >
          <MaterialIcons color={colors.textMuted} name="image-not-supported" size={26} />
          <Text style={styles.mediaFallbackText}>Preview unavailable</Text>
        </View>
      ) : null}

      <View style={styles.cardFooter}>
        <View style={styles.expiry}>
          <MaterialIcons
            color={item.kind === "share" ? colors.accent : colors.textMuted}
            name={item.kind === "share"
              ? "schedule"
              : item.kind === "long-lid"
                ? "movie"
                : "play-circle-outline"}
            size={15}
          />
          <Text style={[styles.expiryText, item.kind !== "share" && styles.nonExpiringText]}>
            {item.kind === "share"
              ? formatShareExpiry(item.expiresAt)
              : item.kind === "long-lid"
                ? "Made for the longer watch"
                : "A moment from the community"}
          </Text>
        </View>
        <View style={styles.stats}>
          <Text style={styles.stat}>{formatCount(item.stats.likes)} appreciations</Text>
          <Text style={styles.stat}>{formatCount(item.stats.comments)} replies</Text>
          <Text style={styles.stat}>{formatCount(item.stats.views)} views</Text>
        </View>
      </View>

      {enableInteractions ? (
        <>
          <View style={styles.interactions}>
            <Pressable
              accessibilityLabel={liked ? "Unlike post" : "Like post"}
              accessibilityRole="button"
              accessibilityState={{ selected: liked }}
              onPress={() => {
                const nextLiked = !liked;
                setLiked(nextLiked);
                setLikeCount(count => Math.max(0, count + (nextLiked ? 1 : -1)));
              }}
              style={({ pressed }) => [
                styles.interactionButton,
                pressed && styles.interactionPressed,
              ]}
            >
              <Heart
                color={liked ? colors.accent : colors.textSecondary}
                fill={liked ? colors.accent : "transparent"}
                size={18}
              />
              <Text style={[styles.interactionLabel, liked && styles.likedLabel]}>
                {formatCount(likeCount)}
              </Text>
            </Pressable>
            <Pressable
              accessibilityLabel={`View ${formatCount((item.stats.comments ?? 0) + comments.length)} comments`}
              accessibilityRole="button"
              accessibilityState={{ expanded: commentsOpen }}
              onPress={() => setCommentsOpen(open => !open)}
              style={({ pressed }) => [
                styles.interactionButton,
                pressed && styles.interactionPressed,
              ]}
            >
              <MessageCircle color={colors.textSecondary} size={18} />
              <Text style={styles.interactionLabel}>
                {formatCount((item.stats.comments ?? 0) + comments.length)}
              </Text>
            </Pressable>
          </View>
          {commentsOpen ? (
            <View style={styles.commentsSection}>
              <Text style={styles.commentsHeading}>Comments</Text>
              {comments.map(comment => (
                <Text key={comment.id} style={styles.commentText}>
                  <Text style={styles.commentAuthor}>@you </Text>
                  {comment.content}
                </Text>
              ))}
              <Text style={styles.commentsHint}>
                Comments added here stay in this demo session.
              </Text>
              <View style={styles.commentComposer}>
                <TextInput
                  accessibilityLabel="Write a comment"
                  onChangeText={setCommentDraft}
                  onSubmitEditing={submitComment}
                  placeholder="Write a comment..."
                  placeholderTextColor={colors.textMuted}
                  returnKeyType="send"
                  style={styles.commentInput}
                  value={commentDraft}
                />
                <Pressable
                  accessibilityLabel="Send comment"
                  accessibilityRole="button"
                  disabled={!commentDraft.trim()}
                  onPress={submitComment}
                  style={({ pressed }) => [
                    styles.sendComment,
                    !commentDraft.trim() && styles.sendCommentDisabled,
                    pressed && styles.interactionPressed,
                  ]}
                >
                  <Send color={colors.text} size={16} />
                </Pressable>
              </View>
            </View>
          ) : null}
        </>
      ) : null}
    </View>
  );
}

function CreatorAvatar({ creatorId }: { creatorId: string }) {
  const [imageFailed, setImageFailed] = useState(false);
  const avatarUri = avatarForCreator(creatorId);

  if (avatarUri && !imageFailed) {
    return (
      <Image
        accessibilityLabel={`${formatUsername(creatorId)} profile`}
        onError={() => setImageFailed(true)}
        source={{ uri: avatarUri }}
        style={styles.avatar}
      />
    );
  }

  return (
    <View accessibilityLabel={`${formatUsername(creatorId)} profile`} style={styles.avatarFallback}>
      <Text style={styles.avatarText}>{creatorId.slice(0, 1).toUpperCase()}</Text>
    </View>
  );
}

export function FeedFilter({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.filter,
        selected && styles.selectedFilter,
        pressed && styles.filterPressed,
      ]}
    >
      <Text style={[styles.filterText, selected && styles.selectedFilterText]}>
        {label}
      </Text>
    </Pressable>
  );
}

function formatCount(value: number | null) {
  return value === null ? "n/a" : value.toLocaleString();
}

function formatShareExpiry(expiresAt: string) {
  const remainingMilliseconds = Date.parse(expiresAt) - Date.now();
  if (remainingMilliseconds <= 0) {
    return "This Share has expired";
  }

  const totalMinutes = Math.ceil(remainingMilliseconds / (60 * 1000));
  const remainingHours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;
  return remainingHours === 0
    ? `Fades in ${remainingMinutes}m`
    : `Fades in ${remainingHours}h ${remainingMinutes}m`;
}

function formatRelativeTime(createdAt: string) {
  const minutes = Math.max(0, Math.floor((Date.now() - Date.parse(createdAt)) / 60_000));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function formatUsername(creatorId: string) {
  return `@${creatorId.replace(/^@/, "")}`;
}

function avatarForCreator(creatorId: string) {
  const avatars: Record<string, string> = {
    sarah_codes: "https://i.pravatar.cc/100?img=47",
    devon_films: "https://i.pravatar.cc/100?img=11",
    alexchen: "https://i.pravatar.cc/100?img=23",
    mayap: "https://i.pravatar.cc/100?img=32",
    jbell: "https://i.pravatar.cc/100?img=15",
    lisawong: "https://i.pravatar.cc/100?img=44",
    alexwong: "https://i.pravatar.cc/100?img=12",
  };
  return avatars[creatorId];
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingVertical: spacing.xl,
  },
  content: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    gap: spacing.xl,
  },
  heading: {
    gap: spacing.sm,
  },
  eyebrow: {
    color: colors.accent,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.8,
  },
  title: {
    color: colors.text,
    fontSize: 36,
    fontWeight: "700",
    letterSpacing: -1.2,
  },
  description: {
    color: colors.textSecondary,
    fontSize: 15,
    lineHeight: 24,
    maxWidth: 560,
  },
  list: {
    gap: spacing.md,
  },
  card: {
    gap: spacing.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    backgroundColor: colors.surface,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  avatarFallback: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
    backgroundColor: colors.accentSoft,
  },
  avatarText: {
    color: colors.accent,
    fontSize: 16,
    fontWeight: "700",
  },
  creatorDetails: {
    flex: 1,
    gap: 4,
  },
  creatorName: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "700",
  },
  createdAt: {
    color: colors.textMuted,
    fontSize: 12,
  },
  kindPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.055)",
  },
  sharePill: {
    backgroundColor: colors.accentSoft,
  },
  kindDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#B7C0CD",
  },
  shareDot: {
    backgroundColor: colors.accent,
  },
  kindLabel: {
    color: colors.textSecondary,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  caption: {
    color: colors.text,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "500",
  },
  media: {
    width: "100%",
    borderRadius: 14,
    backgroundColor: colors.surfaceHover,
  },
  landscapeMedia: {
    aspectRatio: 1.58,
  },
  portraitMedia: {
    aspectRatio: 0.88,
    maxWidth: 380,
    alignSelf: "center",
  },
  mediaFallback: {
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: 14,
    backgroundColor: colors.surfaceHover,
  },
  mediaFallbackText: {
    color: colors.textMuted,
    fontSize: 13,
  },
  cardFooter: {
    gap: spacing.sm,
    paddingTop: spacing.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  expiry: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  expiryText: {
    color: colors.accent,
    fontSize: 12,
    fontWeight: "600",
  },
  nonExpiringText: {
    color: colors.textMuted,
    fontWeight: "500",
  },
  stats: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
  },
  stat: {
    color: colors.textMuted,
    fontSize: 11,
  },
  interactions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg,
    paddingTop: spacing.xs,
  },
  interactionButton: {
    minHeight: 36,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  interactionPressed: {
    opacity: 0.7,
  },
  interactionLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: "600",
  },
  likedLabel: {
    color: colors.accent,
  },
  commentsSection: {
    gap: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  commentsHeading: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "700",
  },
  commentText: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  commentAuthor: {
    color: colors.text,
    fontWeight: "700",
  },
  commentsHint: {
    color: colors.textMuted,
    fontSize: 11,
  },
  commentComposer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  commentInput: {
    flex: 1,
    minHeight: 42,
    paddingHorizontal: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.background,
    color: colors.text,
    fontSize: 13,
  },
  sendComment: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 20,
    backgroundColor: colors.accent,
  },
  sendCommentDisabled: {
    opacity: 0.45,
  },
  emptyState: {
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.xl * 1.5,
    paddingHorizontal: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    backgroundColor: colors.surface,
  },
  emptyIcon: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 24,
    backgroundColor: colors.accentSoft,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 19,
    fontWeight: "700",
    textAlign: "center",
  },
  emptyDescription: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
    maxWidth: 340,
  },
  filter: {
    minHeight: 40,
    justifyContent: "center",
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    backgroundColor: colors.surface,
  },
  selectedFilter: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  filterPressed: {
    opacity: 0.75,
  },
  filterText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: "600",
  },
  selectedFilterText: {
    color: colors.accent,
  },
});
