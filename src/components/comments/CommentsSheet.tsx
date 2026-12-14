import {
  type PropsWithChildren,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  BottomSheetBackdrop,
  BottomSheetFlatList,
  BottomSheetModal,
  BottomSheetTextInput,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import { Heart, Send, X } from "lucide-react-native";
import { GlassCard } from "@/components/dashboard/GlassCard";
import { GradientAvatar } from "@/components/dashboard/GradientAvatar";
import { GradientButton } from "@/components/dashboard/GradientButton";
import type { Comment, Post } from "@/types/dashboard";
import { theme } from "@/theme/theme";
import { formatRelativeTime } from "@/utils/relative-time";

type CommentsSheetProps = {
  post: Post | null;
  onClose: () => void;
  onAddComment: (postId: string, content: string) => void;
  onToggleCommentLike: (postId: string, commentId: string) => void;
};

export function CommentsSheet({
  post,
  onClose,
  onAddComment,
  onToggleCommentLike,
}: CommentsSheetProps) {
  if (!post) return null;

  const content = (
    <CommentsPanel
      bottomSheet={Platform.OS !== "web"}
      comments={post.comments}
      onAddComment={content => onAddComment(post.id, content)}
      onClose={onClose}
      onToggleLike={commentId => onToggleCommentLike(post.id, commentId)}
    />
  );

  return Platform.OS === "web" ? (
    <WebCommentsSheet onClose={onClose} visible>{content}</WebCommentsSheet>
  ) : (
    <NativeCommentsSheet onClose={onClose}>{content}</NativeCommentsSheet>
  );
}

function WebCommentsSheet({
  visible,
  onClose,
  children,
}: PropsWithChildren<{ visible: boolean; onClose: () => void }>) {
  return (
    <Modal
      animationType="slide"
      onRequestClose={onClose}
      transparent
      visible={visible}
    >
      <View style={styles.webRoot}>
        <Pressable
          accessibilityLabel="Close comments"
          accessibilityRole="button"
          onPress={onClose}
          style={styles.backdrop}
        />
        <GlassCard style={styles.webSheet}>
          {children}
        </GlassCard>
      </View>
    </Modal>
  );
}

function NativeCommentsSheet({
  onClose,
  children,
}: PropsWithChildren<{ onClose: () => void }>) {
  const modalRef = useRef<BottomSheetModal>(null);

  useEffect(() => {
    modalRef.current?.present();
    return () => modalRef.current?.dismiss();
  }, []);

  return (
    <BottomSheetModal
      ref={modalRef}
      backdropComponent={props => (
        <BottomSheetBackdrop
          {...props}
          appearsOnIndex={theme.layout.sheetOpenIndex}
          disappearsOnIndex={theme.layout.sheetClosedIndex}
          pressBehavior="close"
        />
      )}
      backgroundStyle={styles.nativeSheet}
      enablePanDownToClose
      handleIndicatorStyle={styles.handle}
      index={theme.layout.sheetOpenIndex}
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
      onDismiss={onClose}
      snapPoints={[...theme.layout.commentSheetSnapPoints]}
    >
      <BottomSheetView style={styles.nativeContent}>{children}</BottomSheetView>
    </BottomSheetModal>
  );
}

function CommentsPanel({
  bottomSheet,
  comments,
  onAddComment,
  onClose,
  onToggleLike,
}: {
  bottomSheet: boolean;
  comments: Comment[];
  onAddComment: (content: string) => void;
  onClose: () => void;
  onToggleLike: (commentId: string) => void;
}) {
  const [draft, setDraft] = useState("");
  const Input = bottomSheet ? BottomSheetTextInput : TextInput;
  const list = bottomSheet ? (
    <BottomSheetFlatList
      contentContainerStyle={styles.listContent}
      data={comments}
      keyExtractor={comment => comment.id}
      renderItem={({ item }) => <CommentRow comment={item} onToggleLike={onToggleLike} />}
      showsVerticalScrollIndicator={false}
    />
  ) : (
    <FlatList
      contentContainerStyle={styles.listContent}
      data={comments}
      keyExtractor={comment => comment.id}
      renderItem={({ item }) => <CommentRow comment={item} onToggleLike={onToggleLike} />}
      showsVerticalScrollIndicator={false}
    />
  );

  function submitComment() {
    const content = draft.trim();
    if (!content) return;
    onAddComment(content);
    setDraft("");
  }

  return (
    <View style={styles.panel}>
      <View style={styles.header}>
        <View style={styles.headerCopy}>
          <Text style={styles.title}>Comments</Text>
          <Text style={styles.subtitle}>
            {comments.length === 1 ? "1 thought in the room" : `${comments.length} thoughts in the room`}
          </Text>
        </View>
        <Pressable
          accessibilityLabel="Close comments"
          accessibilityRole="button"
          hitSlop={theme.spacing.sm}
          onPress={onClose}
          style={styles.closeButton}
        >
          <X
            color={theme.colors.textSecondary}
            size={theme.layout.iconSize}
            strokeWidth={theme.border.iconStrokeWidth}
          />
        </Pressable>
      </View>

      {comments.length > 0 ? (
        <View style={styles.list}>{list}</View>
      ) : (
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Heart
              color={theme.colors.accent2}
              size={theme.layout.iconSize}
              strokeWidth={theme.border.iconStrokeWidth}
            />
          </View>
          <Text style={styles.emptyTitle}>No comments yet</Text>
          <Text style={styles.emptyDescription}>Start the conversation.</Text>
        </View>
      )}

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.composerAvoider}
      >
        <View style={styles.composer}>
          <GradientAvatar size={theme.layout.commentAvatarSize} username="you" />
          <Input
            accessibilityLabel="Write a comment"
            autoFocus
            onChangeText={setDraft}
            onSubmitEditing={submitComment}
            placeholder="Add to the conversation..."
            placeholderTextColor={theme.colors.textMuted}
            returnKeyType="send"
            style={styles.input}
            value={draft}
          />
          <GradientButton
            disabled={!draft.trim()}
            icon={
              <Send
                color={theme.colors.white}
                size={theme.layout.iconSmall}
                strokeWidth={theme.border.iconStrokeWidth}
              />
            }
            onPress={submitComment}
            style={styles.postButton}
          >
            Post
          </GradientButton>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

function CommentRow({
  comment,
  onToggleLike,
}: {
  comment: Comment;
  onToggleLike: (commentId: string) => void;
}) {
  return (
    <View style={styles.commentRow}>
      <GradientAvatar
        size={theme.layout.commentAvatarSize}
        username={comment.author.username}
      />
      <View style={styles.commentBody}>
        <View style={styles.commentHeading}>
          <Text style={styles.commentUsername}>@{comment.author.username}</Text>
          <Text style={styles.commentTime}>{formatRelativeTime(comment.createdAt, true)}</Text>
        </View>
        <Text style={styles.commentText}>{comment.content}</Text>
      </View>
      <Pressable
        accessibilityLabel={comment.likedByMe ? "Unlike comment" : "Like comment"}
        accessibilityRole="button"
        accessibilityState={{ selected: comment.likedByMe }}
        hitSlop={theme.spacing.xs}
        onPress={() => onToggleLike(comment.id)}
        style={styles.commentLike}
      >
        <Heart
          color={comment.likedByMe ? theme.colors.accent3 : theme.colors.textMuted}
          fill={comment.likedByMe ? theme.colors.accent3 : theme.colors.transparent}
          size={theme.layout.commentLikeIconSize}
          strokeWidth={theme.border.iconStrokeWidth}
        />
        {comment.likeCount > 0 ? (
          <Text style={styles.commentLikeCount}>{comment.likeCount}</Text>
        ) : null}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  webRoot: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: theme.colors.transparent,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: theme.colors.overlay,
  },
  webSheet: {
    maxHeight: theme.layout.commentsMaxHeight,
    minHeight: theme.layout.webSheetMinHeight,
    borderBottomLeftRadius: theme.radius.lg,
    borderBottomRightRadius: theme.radius.lg,
    borderTopLeftRadius: theme.radius.xl,
    borderTopRightRadius: theme.radius.xl,
  },
  nativeSheet: {
    backgroundColor: theme.colors.sheet,
    borderTopLeftRadius: theme.radius.xl,
    borderTopRightRadius: theme.radius.xl,
  },
  handle: {
    width: theme.layout.sheetHandleWidth,
    backgroundColor: theme.colors.textMuted,
  },
  nativeContent: {
    flex: 1,
  },
  panel: {
    flex: 1,
    minHeight: theme.layout.sheetPanelMinHeight,
  },
  header: {
    minHeight: theme.layout.sheetHeaderHeight,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: theme.spacing.lg,
    borderBottomWidth: theme.border.width,
    borderBottomColor: theme.colors.border,
  },
  headerCopy: {
    gap: theme.spacing.xxs,
  },
  title: {
    color: theme.colors.text,
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.title,
    fontWeight: theme.typography.weight.bold,
    letterSpacing: theme.typography.letterSpacing.tight,
  },
  subtitle: {
    color: theme.colors.textMuted,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.caption,
    fontWeight: theme.typography.weight.regular,
  },
  closeButton: {
    width: theme.layout.sheetCloseSize,
    height: theme.layout.sheetCloseSize,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface,
  },
  list: {
    flex: 1,
  },
  listContent: {
    flexGrow: 1,
    gap: theme.spacing.lg,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.lg,
  },
  commentRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: theme.spacing.sm,
  },
  commentBody: {
    flex: 1,
    gap: theme.spacing.xs,
  },
  commentHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
  },
  commentUsername: {
    color: theme.colors.text,
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.caption,
    fontWeight: theme.typography.weight.semiBold,
  },
  commentTime: {
    color: theme.colors.textMuted,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.micro,
    fontWeight: theme.typography.weight.regular,
  },
  commentText: {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.body,
    fontWeight: theme.typography.weight.regular,
    lineHeight: theme.typography.lineHeight.body,
  },
  commentLike: {
    minWidth: theme.layout.commentLikeWidth,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: theme.spacing.xxs,
    paddingTop: theme.spacing.xs,
  },
  commentLikeCount: {
    color: theme.colors.textMuted,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.micro,
    fontWeight: theme.typography.weight.regular,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: theme.spacing.sm,
    padding: theme.spacing.xl,
  },
  emptyIcon: {
    width: theme.layout.emptyCommentIconSize,
    height: theme.layout.emptyCommentIconSize,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.gradientWash[0],
  },
  emptyTitle: {
    color: theme.colors.text,
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.lead,
    fontWeight: theme.typography.weight.semiBold,
  },
  emptyDescription: {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.body,
    fontWeight: theme.typography.weight.regular,
  },
  composerAvoider: {
    backgroundColor: theme.colors.sheet,
  },
  composer: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    borderTopWidth: theme.border.width,
    borderTopColor: theme.colors.border,
  },
  input: {
    flex: 1,
    minHeight: theme.layout.commentInputHeight,
    paddingHorizontal: theme.spacing.md,
    borderWidth: theme.border.width,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.full,
    color: theme.colors.text,
    backgroundColor: theme.colors.input,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.caption,
    fontWeight: theme.typography.weight.regular,
  },
  postButton: {
    alignSelf: "auto",
  },
});
