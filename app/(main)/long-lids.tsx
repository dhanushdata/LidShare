import { useEffect, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { VideoView, useVideoPlayer } from "expo-video";
import { ArrowLeft, Heart, Play } from "lucide-react-native";
import { useResponsiveLayout } from "@/design-system/useResponsiveLayout";
import { demoLongLids, type DemoVideo } from "@/mocks/video-demo";
import { theme } from "@/theme/theme";

export default function LongLidsRoute() {
  const { width } = useResponsiveLayout();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [likedIds, setLikedIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const selectedVideo = selectedId
    ? demoLongLids.find(item => item.id === selectedId) ?? null
    : null;
  const selectedLiked = selectedVideo ? likedIds.has(selectedVideo.id) : false;

  function toggleLike() {
    if (!selectedVideo) return;
    setLikedIds(current => {
      const next = new Set(current);
      if (next.has(selectedVideo.id)) next.delete(selectedVideo.id);
      else next.add(selectedVideo.id);
      return next;
    });
  }

  if (selectedVideo) {
    return (
      <LongLidWatchScreen
        item={selectedVideo}
        liked={selectedLiked}
        onBack={() => setSelectedId(null)}
        onToggleLike={toggleLike}
      />
    );
  }

  return (
    <ScrollView
      contentContainerStyle={[
        styles.scrollContent,
        { paddingHorizontal: width < theme.layout.mobileBreakpoint
          ? theme.spacing.md
          : theme.spacing.xl },
      ]}
      showsVerticalScrollIndicator={false}
      style={styles.scroll}
    >
      <View style={styles.content}>
        <View style={styles.heading}>
          <Text style={styles.eyebrow}>LIDSHARE / LONG FORM</Text>
          <Text accessibilityRole="header" style={styles.title}>
            Long Lids
          </Text>
          <Text style={styles.subtitle}>
            Choose a longer story to watch.
          </Text>
        </View>

        <View style={styles.librarySection}>
          <View style={styles.upNextHeading}>
            <Text style={styles.sectionSubtitle}>
              Select a Long Lid to start watching.
            </Text>
            <Text style={styles.sampleCount}>
              {demoLongLids.length.toString().padStart(2, "0")} VIDEOS
            </Text>
          </View>
          <View style={styles.videoList}>
            {demoLongLids.map(item => (
              <LongLidListItem
                key={item.id}
                item={item}
                onPress={() => setSelectedId(item.id)}
              />
            ))}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

function LongLidWatchScreen({
  item,
  liked,
  onBack,
  onToggleLike,
}: {
  item: DemoVideo;
  liked: boolean;
  onBack: () => void;
  onToggleLike: () => void;
}) {
  return (
    <ScrollView
      contentContainerStyle={styles.watchScrollContent}
      showsVerticalScrollIndicator={false}
      style={styles.scroll}
    >
      <View style={styles.watchPage}>
        <Pressable
          accessibilityLabel="Back to Long Lids"
          accessibilityRole="button"
          onPress={onBack}
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.pressedItem,
          ]}
        >
          <ArrowLeft color={theme.colors.textSecondary} size={18} />
          <Text style={styles.backButtonText}>Back to Long Lids</Text>
        </Pressable>
        <LongLidPlayer item={item} key={item.id} />
        <View style={styles.watchTitleBlock}>
          <Text style={styles.videoTitle}>{item.title}</Text>
          <Text style={styles.videoStats}>
            {formatCount(item.views)} demo views · {item.durationLabel}
          </Text>
        </View>
        <View style={styles.watchChannelRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>LS</Text>
          </View>
          <View style={styles.creatorInfo}>
            <Text style={styles.creatorName}>{item.creator}</Text>
          </View>
          <Pressable
            accessibilityLabel={liked ? "Unlike Long Lid" : "Like Long Lid"}
            accessibilityRole="button"
            accessibilityState={{ selected: liked }}
            onPress={onToggleLike}
            style={[styles.likeButton, liked && styles.likedButton]}
          >
            <Heart
              color={liked ? theme.colors.white : theme.colors.accent1}
              fill={liked ? theme.colors.white : "transparent"}
              size={17}
            />
            <Text style={[styles.likeButtonText, liked && styles.likedButtonText]}>
              {formatCount(item.likes + (liked ? 1 : 0))}
            </Text>
          </Pressable>
        </View>
        <View style={styles.descriptionCard}>
          <Text style={styles.descriptionHeading}>Caption</Text>
          <Text style={styles.description}>{item.caption}</Text>
          <Text style={styles.demoNote}>
            Demo video · No real posts or creator data are connected.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

function LongLidPlayer({ item }: { item: DemoVideo }) {
  const [frameRendered, setFrameRendered] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const player = useVideoPlayer(item.videoUri, videoPlayer => {
    videoPlayer.loop = false;
    videoPlayer.muted = false;
  });

  useEffect(() => {
    player.pause();
  }, [player]);

  return (
    <View style={styles.playerFrame}>
      <VideoView
        contentFit="contain"
        fullscreenOptions={{
          enable: true,
          orientation: "landscape",
          autoExitOnRotate: true,
        }}
        nativeControls
        onFirstFrameRender={() => setFrameRendered(true)}
        player={player}
        playsInline
        style={styles.fullFrameMedia}
        surfaceType="textureView"
      />
      {!hasStarted || !frameRendered ? (
        <View style={styles.posterCover}>
          <Image
            resizeMode="cover"
            source={{ uri: item.posterUri }}
            style={styles.fullFrameMedia}
          />
          <View pointerEvents="none" style={styles.posterShade} />
          <Pressable
            accessibilityLabel="Play sample video"
            accessibilityRole="button"
            onPress={() => {
              setHasStarted(true);
              player.play();
            }}
            style={styles.playSample}
          >
            <View style={styles.playIcon}>
              <Play
                color={theme.colors.white}
                fill={theme.colors.white}
                size={24}
              />
            </View>
            <Text style={styles.playSampleText}>PLAY SAMPLE</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

function LongLidListItem({
  item,
  onPress,
}: {
  item: DemoVideo;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.videoItem,
        pressed && styles.pressedItem,
      ]}
    >
      <View style={styles.thumbnailFrame}>
        <Image
          resizeMode="cover"
          source={{ uri: item.posterUri }}
          style={styles.thumbnail}
        />
        <View style={styles.thumbnailPlay}>
          <Play color={theme.colors.white} fill={theme.colors.white} size={16} />
        </View>
        <Text style={styles.thumbnailDuration}>{item.durationLabel}</Text>
      </View>
      <View style={styles.videoItemDetails}>
        <Text numberOfLines={2} style={styles.videoItemTitle}>
          {item.title}
        </Text>
        <Text style={styles.videoItemCreator}>{item.creator}</Text>
        <Text style={styles.videoItemViews}>
          {formatCount(item.views)} demo views · Sample video
        </Text>
      </View>
    </Pressable>
  );
}

function formatCount(value: number) {
  return value >= 1_000 ? `${(value / 1_000).toFixed(1)}k` : String(value);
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
  watchScrollContent: {
    flexGrow: 1,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
  },
  content: {
    width: "100%",
    maxWidth: 1000,
    alignSelf: "center",
    gap: theme.spacing.xl,
  },
  watchPage: {
    width: "100%",
    maxWidth: 1000,
    alignSelf: "center",
    gap: theme.spacing.md,
  },
  heading: {
    gap: theme.spacing.xs,
  },
  eyebrow: {
    color: theme.colors.accent2,
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.micro,
    fontWeight: theme.typography.weight.semiBold,
    letterSpacing: theme.typography.letterSpacing.label,
  },
  title: {
    color: theme.colors.text,
    fontFamily: theme.typography.family.extraBold,
    fontSize: theme.typography.size.display,
    fontWeight: theme.typography.weight.extraBold,
    letterSpacing: theme.typography.letterSpacing.tight,
    lineHeight: theme.typography.lineHeight.display,
  },
  subtitle: {
    maxWidth: 650,
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.body,
    fontWeight: theme.typography.weight.regular,
    lineHeight: theme.typography.lineHeight.body,
  },
  playerFrame: {
    position: "relative",
    overflow: "hidden",
    width: "100%",
    aspectRatio: 16 / 9,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.black,
  },
  fullFrameMedia: {
    ...StyleSheet.absoluteFill,
    width: "100%",
    height: "100%",
  },
  backButton: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: theme.spacing.xs,
  },
  backButtonText: {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.caption,
    fontWeight: theme.typography.weight.semiBold,
  },
  posterCover: {
    ...StyleSheet.absoluteFill,
    zIndex: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  posterShade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(5,6,9,0.38)",
  },
  playSample: {
    alignItems: "center",
    gap: theme.spacing.sm,
  },
  playIcon: {
    width: 58,
    height: 58,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.48)",
    borderRadius: theme.radius.full,
    backgroundColor: "rgba(5,6,9,0.62)",
  },
  playSampleText: {
    color: theme.colors.white,
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.micro,
    fontWeight: theme.typography.weight.bold,
    letterSpacing: theme.typography.letterSpacing.label,
  },
  watchTitleBlock: {
    gap: theme.spacing.xs,
  },
  videoTitle: {
    color: theme.colors.text,
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.title,
    fontWeight: theme.typography.weight.bold,
    letterSpacing: theme.typography.letterSpacing.tight,
    lineHeight: theme.typography.lineHeight.title,
  },
  watchChannelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
  },
  avatar: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: theme.radius.full,
    backgroundColor: "rgba(59,130,246,0.2)",
  },
  avatarText: {
    color: theme.colors.accent1,
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.caption,
    fontWeight: theme.typography.weight.bold,
  },
  creatorInfo: {
    flex: 1,
    gap: theme.spacing.xxs,
  },
  creatorName: {
    color: theme.colors.text,
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.body,
    fontWeight: theme.typography.weight.semiBold,
  },
  videoStats: {
    color: theme.colors.textMuted,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.caption,
    fontWeight: theme.typography.weight.regular,
  },
  likeButton: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.xs,
    paddingHorizontal: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface,
  },
  likedButton: {
    borderColor: theme.colors.accent2,
    backgroundColor: "rgba(59,130,246,0.18)",
  },
  likeButtonText: {
    color: theme.colors.accent1,
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.caption,
    fontWeight: theme.typography.weight.semiBold,
  },
  likedButtonText: {
    color: theme.colors.white,
  },
  descriptionCard: {
    gap: theme.spacing.xs,
    padding: theme.spacing.md,
    borderWidth: theme.border.width,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface,
  },
  descriptionHeading: {
    color: theme.colors.text,
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.body,
    fontWeight: theme.typography.weight.semiBold,
  },
  description: {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.caption,
    fontWeight: theme.typography.weight.regular,
    lineHeight: theme.typography.lineHeight.body,
  },
  demoNote: {
    color: theme.colors.textMuted,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.micro,
    lineHeight: theme.typography.lineHeight.body,
  },
  librarySection: {
    gap: theme.spacing.md,
  },
  upNextHeading: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: theme.spacing.md,
  },
  sectionSubtitle: {
    color: theme.colors.textMuted,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.caption,
    fontWeight: theme.typography.weight.regular,
  },
  sampleCount: {
    color: theme.colors.textMuted,
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.micro,
    fontWeight: theme.typography.weight.semiBold,
    letterSpacing: theme.typography.letterSpacing.label,
  },
  videoList: {
    gap: theme.spacing.sm,
  },
  videoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.md,
    padding: theme.spacing.sm,
    borderWidth: 1,
    borderColor: "transparent",
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface,
  },
  pressedItem: {
    opacity: theme.effects.pressedOpacity,
  },
  thumbnailFrame: {
    position: "relative",
    overflow: "hidden",
    width: 150,
    aspectRatio: 16 / 9,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.sheet,
  },
  thumbnail: {
    width: "100%",
    height: "100%",
  },
  thumbnailPlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(5,6,9,0.16)",
  },
  thumbnailDuration: {
    position: "absolute",
    right: theme.spacing.xs,
    bottom: theme.spacing.xs,
    overflow: "hidden",
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: 2,
    borderRadius: theme.radius.sm,
    color: theme.colors.white,
    backgroundColor: "rgba(5,6,9,0.76)",
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.micro,
    fontWeight: theme.typography.weight.medium,
  },
  videoItemDetails: {
    flex: 1,
    gap: theme.spacing.xxs,
  },
  videoItemTitle: {
    color: theme.colors.text,
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.body,
    fontWeight: theme.typography.weight.semiBold,
    lineHeight: theme.typography.lineHeight.body,
  },
  videoItemCreator: {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.caption,
    fontWeight: theme.typography.weight.medium,
  },
  videoItemViews: {
    color: theme.colors.textMuted,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.micro,
    fontWeight: theme.typography.weight.regular,
  },
});
