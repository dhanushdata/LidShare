import { useEffect, useState } from "react";
import {
  FlatList,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { VideoView, useVideoPlayer } from "expo-video";
import { router } from "expo-router";
import {
  Bookmark,
  Heart,
  MessageCircle,
  Play,
  Send,
  Volume2,
  VolumeX,
  X,
} from "lucide-react-native";
import { demoLids, type DemoVideo } from "@/mocks/video-demo";
import { theme } from "@/theme/theme";

type LidComment = {
  id: string;
  content: string;
};

export default function LidsRoute() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [pageSize, setPageSize] = useState({ width: 0, height: 0 });
  const [likedIds, setLikedIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [savedIds, setSavedIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [commentsByLid, setCommentsByLid] = useState<
    Readonly<Record<string, LidComment[]>>
  >({});
  const [activeCommentsLidId, setActiveCommentsLidId] = useState<string | null>(null);
  const activeCommentsLid = demoLids.find(item => item.id === activeCommentsLidId);
  const viewerWidth = pageSize.width > 0 && pageSize.height > 0
    ? Math.min(pageSize.width, pageSize.height * 9 / 16, 520)
    : 0;
  const viewerHeight = viewerWidth * 16 / 9;

  function measurePage(event: LayoutChangeEvent) {
    setPageSize({
      width: event.nativeEvent.layout.width,
      height: event.nativeEvent.layout.height,
    });
  }

  function updateActivePage(event: NativeSyntheticEvent<NativeScrollEvent>) {
    if (viewerHeight === 0) return;
    const nextIndex = Math.round(
      event.nativeEvent.contentOffset.y / viewerHeight,
    );
    setActiveIndex(Math.min(Math.max(nextIndex, 0), demoLids.length - 1));
  }

  function toggleLike(id: string) {
    setLikedIds(current => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleSave(id: string) {
    setSavedIds(current => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function addComment(id: string, content: string) {
    setCommentsByLid(current => {
      const comments = current[id] ?? [];
      return {
        ...current,
        [id]: [
          {
            id: `${id}-${Date.now().toString(36)}-${comments.length}`,
            content,
          },
          ...comments,
        ],
      };
    });
  }

  return (
    <View onLayout={measurePage} style={styles.screen}>
      <View
        style={[
          styles.viewer,
          {
            width: viewerWidth || "100%",
            height: viewerHeight || "100%",
          },
        ]}
      >
        <FlatList
          data={demoLids}
          disableIntervalMomentum
          extraData={activeIndex}
          getItemLayout={(_, index) => ({
            length: viewerHeight,
            offset: viewerHeight * index,
            index,
          })}
          initialNumToRender={1}
          keyExtractor={item => item.id}
          onMomentumScrollEnd={updateActivePage}
          onScroll={updateActivePage}
          pagingEnabled
          renderItem={({ item, index }) => (
            <LidPage
              active={index === activeIndex}
              commentCount={commentsByLid[item.id]?.length ?? 0}
              height={viewerHeight}
              isSaved={savedIds.has(item.id)}
              item={item}
              liked={likedIds.has(item.id)}
              onOpenComments={() => setActiveCommentsLidId(item.id)}
              onSend={() => router.push("/messages")}
              onToggleSave={() => toggleSave(item.id)}
              onToggleLike={() => toggleLike(item.id)}
            />
          )}
          showsVerticalScrollIndicator={false}
          style={styles.list}
          scrollEventThrottle={16}
          windowSize={3}
        />
      </View>
      {activeCommentsLid ? (
        <LidCommentsModal
          comments={commentsByLid[activeCommentsLid.id] ?? []}
          item={activeCommentsLid}
          onAddComment={content => addComment(activeCommentsLid.id, content)}
          onClose={() => setActiveCommentsLidId(null)}
        />
      ) : null}
    </View>
  );
}

function LidPage({
  item,
  active,
  height,
  liked,
  isSaved,
  commentCount,
  onOpenComments,
  onSend,
  onToggleSave,
  onToggleLike,
}: {
  item: DemoVideo;
  active: boolean;
  height: number;
  liked: boolean;
  isSaved: boolean;
  commentCount: number;
  onOpenComments: () => void;
  onSend: () => void;
  onToggleSave: () => void;
  onToggleLike: () => void;
}) {
  return (
    <View style={[styles.page, { height: height || "100%" }]}>
      {active ? (
        <ActiveLidPlayer
          item={item}
          commentCount={commentCount}
          isSaved={isSaved}
          liked={liked}
          onOpenComments={onOpenComments}
          onSend={onSend}
          onToggleSave={onToggleSave}
          onToggleLike={onToggleLike}
        />
      ) : (
        <LidPreview
          commentCount={commentCount}
          isSaved={isSaved}
          item={item}
          liked={liked}
          onOpenComments={onOpenComments}
          onSend={onSend}
          onToggleSave={onToggleSave}
          onToggleLike={onToggleLike}
        />
      )}
    </View>
  );
}

function ActiveLidPlayer({
  item,
  liked,
  commentCount,
  isSaved,
  onOpenComments,
  onSend,
  onToggleSave,
  onToggleLike,
}: {
  item: DemoVideo;
  liked: boolean;
  commentCount: number;
  isSaved: boolean;
  onOpenComments: () => void;
  onSend: () => void;
  onToggleSave: () => void;
  onToggleLike: () => void;
}) {
  const player = useVideoPlayer(item.videoUri, videoPlayer => {
    videoPlayer.loop = true;
    videoPlayer.muted = true;
  });
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [hasFirstFrame, setHasFirstFrame] = useState(false);

  useEffect(() => {
    const subscription = player.addListener("playingChange", event => {
      setIsPlaying(event.isPlaying);
    });
    player.play();
    return () => {
      subscription.remove();
      player.pause();
    };
  }, [player]);

  function togglePlayback() {
    if (player.playing) player.pause();
    else player.play();
  }

  function toggleMute() {
    player.muted = !isMuted;
    setIsMuted(!isMuted);
  }

  return (
    <View style={styles.media}>
      <VideoView
        contentFit="cover"
        nativeControls={false}
        onFirstFrameRender={() => setHasFirstFrame(true)}
        player={player}
        playsInline
        pointerEvents="none"
        style={styles.media}
        surfaceType="textureView"
      />
      {!hasFirstFrame ? (
        <Image resizeMode="cover" source={{ uri: item.posterUri }} style={styles.media} />
      ) : null}
      <Pressable
        accessibilityLabel={isPlaying ? "Pause Lid" : "Play Lid"}
        accessibilityRole="button"
        onPress={togglePlayback}
        style={styles.playbackTapTarget}
      />
      <PageOverlay
        item={item}
        interactive
        commentCount={commentCount}
        isSaved={isSaved}
        liked={liked}
        isPlaying={isPlaying}
        isMuted={isMuted}
        onToggleLike={onToggleLike}
        onOpenComments={onOpenComments}
        onSend={onSend}
        onToggleSave={onToggleSave}
        onToggleMute={toggleMute}
        onTogglePlayback={togglePlayback}
      />
    </View>
  );
}

function LidPreview({
  item,
  liked,
  commentCount,
  isSaved,
  onOpenComments,
  onSend,
  onToggleSave,
  onToggleLike,
}: {
  item: DemoVideo;
  liked: boolean;
  commentCount: number;
  isSaved: boolean;
  onOpenComments: () => void;
  onSend: () => void;
  onToggleSave: () => void;
  onToggleLike: () => void;
}) {
  return (
    <View style={styles.media}>
      <Image resizeMode="cover" source={{ uri: item.posterUri }} style={styles.media} />
      <PageOverlay
        item={item}
        interactive={false}
        commentCount={commentCount}
        isSaved={isSaved}
        liked={liked}
        isPlaying={false}
        isMuted
        onToggleLike={onToggleLike}
        onOpenComments={onOpenComments}
        onSend={onSend}
        onToggleSave={onToggleSave}
        onToggleMute={() => {}}
        onTogglePlayback={() => {}}
      />
    </View>
  );
}

function PageOverlay({
  item,
  liked,
  commentCount,
  isSaved,
  interactive,
  isPlaying,
  isMuted,
  onToggleLike,
  onOpenComments,
  onSend,
  onToggleSave,
  onToggleMute,
  onTogglePlayback,
}: {
  item: DemoVideo;
  liked: boolean;
  commentCount: number;
  isSaved: boolean;
  interactive: boolean;
  isPlaying: boolean;
  isMuted: boolean;
  onToggleLike: () => void;
  onOpenComments: () => void;
  onSend: () => void;
  onToggleSave: () => void;
  onToggleMute: () => void;
  onTogglePlayback: () => void;
}) {
  const [captionExpanded, setCaptionExpanded] = useState(false);

  return (
    <>
      <LinearGradient
        colors={["rgba(5,6,9,0.5)", "transparent", "rgba(5,6,9,0.08)", "rgba(5,6,9,0.88)"]}
        locations={[0, 0.3, 0.58, 1]}
        pointerEvents="none"
        style={StyleSheet.absoluteFill}
      />
      <View pointerEvents="none" style={styles.topLabels}>
        <View style={styles.formatBadge}>
          <Text style={styles.formatBadgeText}>LID · SHORT FORM</Text>
        </View>
        <Text style={styles.demoBadge}>DEMO</Text>
      </View>
      <View style={styles.actionRail}>
        <Pressable
          accessibilityLabel={liked ? "Unlike Lid" : "Like Lid"}
          accessibilityRole="button"
          onPress={onToggleLike}
          style={styles.actionButton}
        >
          <Heart
            color={liked ? theme.colors.accent1 : theme.colors.white}
            fill={liked ? theme.colors.accent1 : "transparent"}
            size={26}
          />
          <Text style={styles.actionCount}>
            {formatCount(item.likes + (liked ? 1 : 0))}
          </Text>
        </Pressable>
        <Pressable
          accessibilityLabel={`View ${commentCount} comments`}
          accessibilityRole="button"
          onPress={onOpenComments}
          style={styles.actionButton}
        >
          <MessageCircle color={theme.colors.white} size={24} />
          <Text style={styles.actionCount}>
            {commentCount > 0 ? formatCount(commentCount) : "Comment"}
          </Text>
        </Pressable>
        <Pressable
          accessibilityLabel="Send Lid"
          accessibilityRole="button"
          onPress={onSend}
          style={styles.actionButton}
        >
          <Send color={theme.colors.white} size={23} />
          <Text style={styles.actionCount}>Send</Text>
        </Pressable>
        <Pressable
          accessibilityLabel={isSaved ? "Remove saved Lid" : "Save Lid"}
          accessibilityRole="button"
          accessibilityState={{ selected: isSaved }}
          onPress={onToggleSave}
          style={styles.actionButton}
        >
          <Bookmark
            color={isSaved ? theme.colors.accent1 : theme.colors.white}
            fill={isSaved ? theme.colors.accent1 : "transparent"}
            size={23}
          />
          <Text style={styles.actionCount}>{isSaved ? "Saved" : "Save"}</Text>
        </Pressable>
        {interactive ? (
          <Pressable
            accessibilityLabel={isMuted ? "Unmute video" : "Mute video"}
            accessibilityRole="button"
            onPress={onToggleMute}
            style={styles.actionButton}
          >
            {isMuted ? (
              <VolumeX color={theme.colors.white} size={23} />
            ) : (
              <Volume2 color={theme.colors.white} size={23} />
            )}
            <Text style={styles.actionCount}>Sound</Text>
          </Pressable>
        ) : null}
      </View>
      <View style={styles.captionBlock}>
        <View style={styles.creatorRow}>
          {item.avatarUri ? (
            <Image
              accessibilityLabel={`@${item.username ?? item.creator} profile picture`}
              source={{ uri: item.avatarUri }}
              style={styles.creatorAvatar}
            />
          ) : null}
          <Text style={styles.creator}>
            @{item.username ?? item.creator}
          </Text>
        </View>
        <Pressable
          accessibilityLabel={captionExpanded ? "Minimize caption" : "Expand caption"}
          accessibilityRole="button"
          accessibilityState={{ expanded: captionExpanded }}
          onPress={() => setCaptionExpanded(expanded => !expanded)}
        >
          <Text
            numberOfLines={captionExpanded ? undefined : 1}
            style={styles.captionTitle}
          >
            {item.title}
          </Text>
        </Pressable>
        <Text
          numberOfLines={captionExpanded ? undefined : 1}
          style={styles.caption}
        >
          {item.caption}
        </Text>
        {captionExpanded ? (
          <Text style={styles.demoNote}>Sample clip · no real post data</Text>
        ) : null}
      </View>
      {interactive && !isPlaying ? (
        <Pressable
          accessibilityLabel="Play Lid"
          accessibilityRole="button"
          onPress={onTogglePlayback}
          style={styles.centerPlay}
        >
          <Play color={theme.colors.white} fill={theme.colors.white} size={26} />
        </Pressable>
      ) : null}
    </>
  );
}

function LidCommentsModal({
  item,
  comments,
  onAddComment,
  onClose,
}: {
  item: DemoVideo;
  comments: LidComment[];
  onAddComment: (content: string) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState("");

  function submitComment() {
    const content = draft.trim();
    if (!content) return;
    onAddComment(content);
    setDraft("");
  }

  return (
    <Modal
      animationType="slide"
      onRequestClose={onClose}
      transparent
      visible
    >
      <View style={styles.commentsModalRoot}>
        <Pressable
          accessibilityLabel="Close comments"
          accessibilityRole="button"
          onPress={onClose}
          style={styles.commentsBackdrop}
        />
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.commentsSheet}
        >
          <View style={styles.commentsHeader}>
            <View>
              <Text style={styles.commentsTitle}>Comments</Text>
              <Text style={styles.commentsSubtitle}>
                {item.title}
              </Text>
            </View>
            <Pressable
              accessibilityLabel="Close comments"
              accessibilityRole="button"
              onPress={onClose}
              style={styles.closeComments}
            >
              <X color={theme.colors.textSecondary} size={20} />
            </Pressable>
          </View>
          <ScrollView
            contentContainerStyle={styles.commentsList}
            showsVerticalScrollIndicator={false}
          >
            {comments.length ? comments.map(comment => (
              <Text key={comment.id} style={styles.lidComment}>
                <Text style={styles.commentUsername}>@you </Text>
                {comment.content}
              </Text>
            )) : (
              <Text style={styles.emptyComments}>
                No comments yet. Start the conversation.
              </Text>
            )}
          </ScrollView>
          <View style={styles.commentComposer}>
            <TextInput
              accessibilityLabel="Write a comment"
              onChangeText={setDraft}
              onSubmitEditing={submitComment}
              placeholder="Write a comment..."
              placeholderTextColor={theme.colors.textMuted}
              returnKeyType="send"
              style={styles.commentInput}
              value={draft}
            />
            <Pressable
              accessibilityLabel="Send comment"
              accessibilityRole="button"
              disabled={!draft.trim()}
              onPress={submitComment}
              style={({ pressed }) => [
                styles.sendComment,
                !draft.trim() && styles.sendCommentDisabled,
                pressed && styles.actionPressed,
              ]}
            >
              <Send color={theme.colors.white} size={17} />
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

function formatCount(value: number) {
  return value >= 1_000 ? `${(value / 1_000).toFixed(1)}k` : String(value);
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.black,
  },
  viewer: {
    overflow: "hidden",
    aspectRatio: 9 / 16,
    backgroundColor: theme.colors.black,
  },
  list: {
    flex: 1,
  },
  page: {
    width: "100%",
    overflow: "hidden",
    backgroundColor: theme.colors.black,
  },
  media: {
    ...StyleSheet.absoluteFill,
    width: "100%",
    height: "100%",
    backgroundColor: theme.colors.black,
  },
  playbackTapTarget: {
    ...StyleSheet.absoluteFill,
    zIndex: 1,
  },
  topLabels: {
    position: "absolute",
    zIndex: 2,
    top: theme.spacing.md,
    left: theme.spacing.md,
    right: theme.spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  formatBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    borderRadius: theme.radius.full,
    backgroundColor: "rgba(5,6,9,0.46)",
  },
  formatBadgeText: {
    color: theme.colors.white,
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.micro,
    fontWeight: theme.typography.weight.semiBold,
    letterSpacing: theme.typography.letterSpacing.label,
  },
  demoBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    overflow: "hidden",
    borderRadius: theme.radius.full,
    color: theme.colors.white,
    backgroundColor: "rgba(59,130,246,0.82)",
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.micro,
    fontWeight: theme.typography.weight.bold,
    letterSpacing: theme.typography.letterSpacing.label,
  },
  actionRail: {
    position: "absolute",
    zIndex: 3,
    right: theme.spacing.md,
    bottom: 116,
    alignItems: "center",
    gap: theme.spacing.lg,
  },
  actionButton: {
    minWidth: 46,
    alignItems: "center",
    gap: theme.spacing.xxs,
  },
  actionPressed: {
    opacity: theme.effects.pressedOpacity,
  },
  actionCount: {
    color: theme.colors.white,
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.micro,
    fontWeight: theme.typography.weight.semiBold,
    textShadowColor: theme.colors.black,
    textShadowRadius: 4,
  },
  captionBlock: {
    position: "absolute",
    zIndex: 2,
    right: 76,
    bottom: theme.spacing.xl,
    left: theme.spacing.md,
    gap: theme.spacing.xs,
  },
  creatorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.xs,
  },
  creatorAvatar: {
    width: 34,
    height: 34,
    borderRadius: theme.radius.full,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.64)",
  },
  creator: {
    color: theme.colors.white,
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.body,
    fontWeight: theme.typography.weight.bold,
  },
  captionTitle: {
    color: theme.colors.white,
    fontFamily: theme.typography.family.bold,
    fontSize: 20,
    fontWeight: theme.typography.weight.bold,
    lineHeight: 27,
  },
  caption: {
    color: "rgba(255,255,255,0.86)",
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.caption,
    fontWeight: theme.typography.weight.regular,
    lineHeight: theme.typography.lineHeight.caption,
  },
  demoNote: {
    color: "rgba(255,255,255,0.62)",
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.micro,
    fontWeight: theme.typography.weight.medium,
  },
  centerPlay: {
    position: "absolute",
    zIndex: 3,
    top: "50%",
    left: "50%",
    width: 58,
    height: 58,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.38)",
    borderRadius: theme.radius.full,
    backgroundColor: "rgba(5,6,9,0.52)",
    transform: [{ translateX: -29 }, { translateY: -29 }],
  },
  commentsModalRoot: {
    flex: 1,
    justifyContent: "flex-end",
  },
  commentsBackdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: theme.colors.overlay,
  },
  commentsSheet: {
    width: "100%",
    maxWidth: 520,
    maxHeight: "72%",
    alignSelf: "center",
    gap: theme.spacing.md,
    padding: theme.spacing.lg,
    borderTopLeftRadius: theme.radius.lg,
    borderTopRightRadius: theme.radius.lg,
    backgroundColor: theme.colors.sheet,
  },
  commentsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.spacing.md,
  },
  commentsTitle: {
    color: theme.colors.text,
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.title,
    fontWeight: theme.typography.weight.bold,
  },
  commentsSubtitle: {
    marginTop: theme.spacing.xxs,
    color: theme.colors.textMuted,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.caption,
  },
  closeComments: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface,
  },
  commentsList: {
    gap: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  lidComment: {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.body,
    lineHeight: theme.typography.lineHeight.body,
  },
  commentUsername: {
    color: theme.colors.text,
    fontFamily: theme.typography.family.semiBold,
    fontWeight: theme.typography.weight.semiBold,
  },
  emptyComments: {
    paddingVertical: theme.spacing.xl,
    color: theme.colors.textMuted,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.body,
    textAlign: "center",
  },
  commentComposer: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
  },
  commentInput: {
    flex: 1,
    minHeight: 44,
    paddingHorizontal: theme.spacing.md,
    borderWidth: theme.border.width,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.full,
    color: theme.colors.text,
    backgroundColor: theme.colors.bg,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.body,
  },
  sendComment: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.accent2,
  },
  sendCommentDisabled: {
    opacity: theme.effects.disabledOpacity,
  },
});
