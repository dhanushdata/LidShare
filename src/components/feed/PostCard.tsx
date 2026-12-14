import { useEffect, useRef } from "react";
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import {
  Clapperboard,
  Eye,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Play,
  type LucideIcon,
} from "lucide-react-native";
import Svg, { Defs, LinearGradient as SvgGradient, Path, Stop } from "react-native-svg";
import { GlassCard } from "@/components/dashboard/GlassCard";
import { GradientAvatar } from "@/components/dashboard/GradientAvatar";
import type { Post } from "@/types/dashboard";
import { theme } from "@/theme/theme";
import { formatRelativeTime } from "@/utils/relative-time";

type PostCardProps = {
  post: Post;
  index: number;
  onLike: (postId: string) => void;
  onOpenComments: (postId: string) => void;
};

const artworkIcons: Record<Post["format"], LucideIcon> = {
  share: Eye,
  lid: Play,
  "long-lid": Clapperboard,
};

const formatLabels: Record<Post["format"], string> = {
  share: "24-HOUR SHARE",
  lid: "LID",
  "long-lid": "LONG LID",
};

export function PostCard({ post, index, onLike, onOpenComments }: PostCardProps) {
  const entranceOpacity = useRef(new Animated.Value(theme.motion.initialOpacity)).current;
  const entranceOffset = useRef(new Animated.Value(theme.motion.initialOffsetY)).current;
  const cardScale = useRef(new Animated.Value(theme.motion.visibleOpacity)).current;
  const likeScale = useRef(new Animated.Value(theme.motion.visibleOpacity)).current;
  const burstOpacity = useRef(new Animated.Value(theme.motion.initialOpacity)).current;
  const burstScale = useRef(new Animated.Value(theme.motion.initialOpacity)).current;
  const hasMounted = useRef(false);
  const lastArtworkTap = useRef(0);

  useEffect(() => {
    const entrance = Animated.parallel([
      Animated.timing(entranceOpacity, {
        toValue: theme.motion.visibleOpacity,
        duration: theme.motion.enterDuration,
        delay: index * theme.motion.staggerDelay,
        easing: theme.motion.enterEasing,
        useNativeDriver: true,
      }),
      Animated.timing(entranceOffset, {
        toValue: theme.motion.visibleOffsetY,
        duration: theme.motion.enterDuration,
        delay: index * theme.motion.staggerDelay,
        easing: theme.motion.enterEasing,
        useNativeDriver: true,
      }),
    ]);
    entrance.start();
    return () => entrance.stop();
  }, [entranceOffset, entranceOpacity, index]);

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }

    Animated.sequence([
      Animated.spring(likeScale, {
        toValue: theme.motion.likePopScale,
        ...theme.motion.heartSpring,
        useNativeDriver: true,
      }),
      Animated.spring(likeScale, {
        toValue: theme.motion.visibleOpacity,
        ...theme.motion.heartSpring,
        useNativeDriver: true,
      }),
    ]).start();
  }, [likeScale, post.likedByMe]);

  function animatePress(value: number) {
    Animated.spring(cardScale, {
      toValue: value,
      ...theme.motion.pressSpring,
      useNativeDriver: true,
    }).start();
  }

  function toggleLike() {
    if (Platform.OS !== "web") {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onLike(post.id);
  }

  function handleArtworkPress() {
    const now = Date.now();
    if (now - lastArtworkTap.current < theme.timing.doubleTapMs) {
      lastArtworkTap.current = 0;
      showHeartBurst();
      if (!post.likedByMe) toggleLike();
      return;
    }
    lastArtworkTap.current = now;
  }

  function showHeartBurst() {
    burstOpacity.setValue(theme.motion.visibleOpacity);
    burstScale.setValue(theme.motion.initialOpacity);
    Animated.parallel([
      Animated.sequence([
        Animated.spring(burstScale, {
          toValue: theme.motion.burstPeakScale,
          ...theme.motion.heartSpring,
          useNativeDriver: true,
        }),
        Animated.spring(burstScale, {
          toValue: theme.motion.visibleOpacity,
          ...theme.motion.heartSpring,
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.delay(theme.motion.burstFadeDelay),
        Animated.timing(burstOpacity, {
          toValue: theme.motion.initialOpacity,
          duration: theme.motion.burstFadeDuration,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }

  const latestComments = post.comments.slice(0, theme.layout.inlineCommentLimit);

  return (
    <Animated.View
      style={[
        styles.animatedCard,
        {
          opacity: entranceOpacity,
          transform: [
            { translateY: entranceOffset },
            { scale: cardScale },
          ],
        },
      ]}
    >
      <Pressable
        onPressIn={() => animatePress(theme.motion.pressScale)}
        onPressOut={() => animatePress(theme.motion.visibleOpacity)}
      >
        <GlassCard style={styles.card}>
          <View style={styles.header}>
            <GradientAvatar username={post.author.username} />
            <View style={styles.authorInfo}>
              <Text style={styles.username}>@{post.author.username}</Text>
              <Text style={styles.timestamp}>{formatRelativeTime(post.createdAt)}</Text>
            </View>
            {post.format === "share" ? (
              <ShareBadge />
            ) : (
              <FormatBadge format={post.format} />
            )}
            <Pressable
              accessibilityLabel="More post options"
              accessibilityRole="button"
              hitSlop={theme.spacing.xs}
              style={styles.moreAction}
            >
              <MoreHorizontal
                color={theme.colors.textMuted}
                size={theme.layout.iconSize}
                strokeWidth={theme.border.iconStrokeWidth}
              />
            </Pressable>
          </View>

          <Text style={styles.content}>{post.content}</Text>

          <PostArtwork
            burstOpacity={burstOpacity}
            burstScale={burstScale}
            onPress={handleArtworkPress}
            post={post}
          />

          <View style={styles.actions}>
            <Pressable
              accessibilityLabel={post.likedByMe ? "Unlike post" : "Like post"}
              accessibilityRole="button"
              accessibilityState={{ selected: post.likedByMe }}
              hitSlop={theme.spacing.xs}
              onPress={toggleLike}
              style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}
            >
              <Animated.View style={{ transform: [{ scale: likeScale }] }}>
                <LikeIcon liked={post.likedByMe} />
              </Animated.View>
              <Text style={[styles.actionCount, post.likedByMe && styles.likedCount]}>
                {formatCount(post.likeCount)}
              </Text>
            </Pressable>
            <Pressable
              accessibilityLabel={`View ${formatCount(post.commentCount)} comments`}
              accessibilityRole="button"
              onPress={() => onOpenComments(post.id)}
              style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}
            >
              <MessageCircle
                color={theme.colors.textSecondary}
                size={theme.layout.iconSize}
                strokeWidth={theme.border.iconStrokeWidth}
              />
              <Text style={styles.actionCount}>{formatCount(post.commentCount)}</Text>
            </Pressable>
            <View style={styles.views}>
              <Eye
                color={theme.colors.textMuted}
                size={theme.layout.iconSmall}
                strokeWidth={theme.border.iconStrokeWidth}
              />
              <Text style={styles.viewCount}>{formatCount(post.viewCount)}</Text>
            </View>
          </View>

          <View style={styles.commentPreview}>
            {latestComments.map(comment => (
              <Text key={comment.id} numberOfLines={2} style={styles.inlineComment}>
                <Text style={styles.inlineUsername}>@{comment.author.username} </Text>
                {comment.content}
              </Text>
            ))}
            <Pressable
              accessibilityRole="button"
              onPress={() => onOpenComments(post.id)}
              style={styles.viewComments}
            >
              <Text style={styles.viewCommentsText}>
                {post.commentCount > 0
                  ? `View all ${formatCount(post.commentCount)} comments`
                  : "Start the conversation"}
              </Text>
            </Pressable>
          </View>
        </GlassCard>
      </Pressable>
    </Animated.View>
  );
}

function PostArtwork({
  post,
  onPress,
  burstOpacity,
  burstScale,
}: {
  post: Post;
  onPress: () => void;
  burstOpacity: Animated.Value;
  burstScale: Animated.Value;
}) {
  const ArtworkIcon = artworkIcons[post.format];
  const aspectRatio = post.format === "lid"
    ? theme.layout.portraitAspectRatio
    : theme.layout.landscapeAspectRatio;

  return (
    <Pressable
      accessibilityLabel={`${formatLabels[post.format]} visual. Double tap to like.`}
      accessibilityRole="imagebutton"
      onPress={onPress}
      style={[styles.artwork, { aspectRatio }]}
    >
      <LinearGradient
        colors={theme.colors.artwork[post.artwork]}
        end={theme.layout.artworkGradientEnd}
        start={theme.layout.artworkGradientStart}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.artworkHalo} />
      <View style={styles.artworkTop}>
        <Text style={styles.artworkEyebrow}>LIDSHARE / {formatLabels[post.format]}</Text>
        <ArtworkIcon
          color={theme.colors.text}
          size={theme.layout.artworkIconSize}
          strokeWidth={theme.border.iconStrokeWidth}
        />
      </View>
      <View style={styles.artworkCenter}>
        <View style={styles.artworkMark}>
          <ArtworkIcon
            color={theme.colors.text}
            size={theme.layout.artworkMarkSize}
            strokeWidth={theme.border.iconStrokeWidth}
          />
        </View>
      </View>
      <View style={styles.artworkBottom}>
        <Text numberOfLines={1} style={styles.artworkCaption}>
          {post.format === "share" ? "A MOMENT, WHILE IT'S HERE" : "A LITTLE ROOM FOR A STORY"}
        </Text>
        <View style={styles.artworkRule} />
      </View>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.heartBurst,
          { opacity: burstOpacity, transform: [{ scale: burstScale }] },
        ]}
      >
        <Heart
          color={theme.colors.white}
          fill={theme.colors.white}
          size={theme.layout.heartBurstSize}
          strokeWidth={theme.border.iconStrokeWidth}
        />
      </Animated.View>
    </Pressable>
  );
}

function ShareBadge() {
  const pulse = useRef(new Animated.Value(theme.motion.visibleOpacity)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: theme.motion.pulseMin,
          duration: theme.motion.pulseDuration,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: theme.motion.visibleOpacity,
          duration: theme.motion.pulseDuration,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [pulse]);

  return (
    <LinearGradient
      colors={theme.colors.gradientWash}
      end={theme.layout.gradientEnd}
      start={theme.layout.gradientStart}
      style={styles.shareBadge}
    >
      <Animated.View
        style={[
          styles.shareDot,
          { opacity: pulse, transform: [{ scale: pulse }] },
        ]}
      />
      <Text style={styles.shareBadgeText}>24-HOUR SHARE</Text>
    </LinearGradient>
  );
}

function FormatBadge({ format }: { format: Exclude<Post["format"], "share"> }) {
  const label = formatLabels[format];
  return (
    <View style={styles.formatBadge}>
      <Text style={styles.formatBadgeText}>{label}</Text>
    </View>
  );
}

function LikeIcon({ liked }: { liked: boolean }) {
  if (!liked) {
    return (
      <Heart
        color={theme.colors.textSecondary}
        size={theme.layout.iconSize}
        strokeWidth={theme.border.iconStrokeWidth}
      />
    );
  }

  return (
    <Svg height={theme.layout.iconSize} viewBox={theme.layout.iconViewBox} width={theme.layout.iconSize}>
      <Defs>
        <SvgGradient id={theme.gradientIds.like} x1={theme.layout.svgGradientStart.x1} y1={theme.layout.svgGradientStart.y1} x2={theme.layout.svgGradientEnd.x2} y2={theme.layout.svgGradientEnd.y2}>
          <Stop offset={theme.layout.svgGradientStops.first} stopColor={theme.colors.accent1} />
          <Stop offset={theme.layout.svgGradientStops.middle} stopColor={theme.colors.accent2} />
          <Stop offset={theme.layout.svgGradientStops.last} stopColor={theme.colors.accent3} />
        </SvgGradient>
      </Defs>
      <Path
        d={theme.paths.heart}
        fill={`url(#${theme.gradientIds.like})`}
        stroke={`url(#${theme.gradientIds.like})`}
        strokeWidth={theme.border.iconStrokeWidth}
      />
    </Svg>
  );
}

function formatCount(value: number) {
  if (value >= theme.numberFormats.millionThreshold) {
    return `${(value / theme.numberFormats.millionDivisor).toFixed(theme.numberFormats.decimalPlaces)}m`;
  }
  if (value >= theme.numberFormats.thousandThreshold) {
    return `${(value / theme.numberFormats.thousandDivisor).toFixed(theme.numberFormats.decimalPlaces)}k`;
  }
  return value.toLocaleString();
}

const styles = StyleSheet.create({
  animatedCard: {
    width: "100%",
  },
  card: {
    gap: theme.spacing.md,
    padding: theme.spacing.lg,
    borderRadius: theme.radius.md,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
  },
  authorInfo: {
    flex: 1,
    gap: theme.spacing.xxs,
  },
  username: {
    color: theme.colors.text,
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.body,
    fontWeight: theme.typography.weight.semiBold,
  },
  timestamp: {
    color: theme.colors.textMuted,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.caption,
    fontWeight: theme.typography.weight.regular,
  },
  moreAction: {
    alignItems: "center",
    justifyContent: "center",
    padding: theme.spacing.xxs,
  },
  content: {
    color: theme.colors.text,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.lead,
    fontWeight: theme.typography.weight.regular,
    lineHeight: theme.typography.lineHeight.lead,
  },
  shareBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.xs,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.full,
  },
  shareDot: {
    width: theme.layout.shareDotSize,
    height: theme.layout.shareDotSize,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.accent1,
  },
  shareBadgeText: {
    color: theme.colors.text,
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.micro,
    fontWeight: theme.typography.weight.semiBold,
    letterSpacing: theme.typography.letterSpacing.label,
  },
  formatBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderWidth: theme.border.width,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface,
  },
  formatBadgeText: {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.micro,
    fontWeight: theme.typography.weight.semiBold,
    letterSpacing: theme.typography.letterSpacing.label,
  },
  artwork: {
    position: "relative",
    overflow: "hidden",
    width: "100%",
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.sheet,
  },
  artworkHalo: {
    position: "absolute",
    width: theme.layout.artworkHaloSize,
    height: theme.layout.artworkHaloSize,
    top: theme.layout.artworkHaloTop,
    right: theme.layout.artworkHaloRight,
    borderRadius: theme.radius.full,
    borderWidth: theme.border.width,
    borderColor: theme.colors.artworkHalo,
    backgroundColor: theme.colors.artworkHaloFill,
  },
  artworkTop: {
    position: "absolute",
    top: theme.spacing.md,
    left: theme.spacing.md,
    right: theme.spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  artworkEyebrow: {
    color: theme.colors.artworkText,
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.micro,
    fontWeight: theme.typography.weight.semiBold,
    letterSpacing: theme.typography.letterSpacing.label,
  },
  artworkCenter: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  artworkMark: {
    width: theme.layout.artworkMarkContainerSize,
    height: theme.layout.artworkMarkContainerSize,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: theme.border.width,
    borderColor: theme.colors.artworkHalo,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.artworkHaloFill,
  },
  artworkBottom: {
    position: "absolute",
    left: theme.spacing.md,
    right: theme.spacing.md,
    bottom: theme.spacing.md,
    gap: theme.spacing.xs,
  },
  artworkCaption: {
    color: theme.colors.artworkText,
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.micro,
    fontWeight: theme.typography.weight.semiBold,
    letterSpacing: theme.typography.letterSpacing.label,
  },
  artworkRule: {
    height: theme.border.width,
    backgroundColor: theme.colors.artworkHalo,
  },
  heartBurst: {
    position: "absolute",
    top: theme.layout.heartBurstTop,
    left: theme.layout.heartBurstLeft,
    zIndex: theme.layers.heartBurst,
    shadowColor: theme.colors.black,
    shadowOpacity: theme.effects.cardShadow.opacity,
    shadowRadius: theme.effects.cardShadow.radius,
    shadowOffset: {
      width: theme.effects.cardShadow.offsetX,
      height: theme.effects.cardShadow.offsetY,
    },
    elevation: theme.effects.cardShadow.elevation,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.lg,
  },
  action: {
    minHeight: theme.layout.actionHeight,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.xs,
  },
  actionPressed: {
    opacity: theme.effects.pressedOpacity,
  },
  actionCount: {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.caption,
    fontWeight: theme.typography.weight.medium,
  },
  likedCount: {
    color: theme.colors.accent2,
  },
  views: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.xs,
    marginLeft: "auto",
  },
  viewCount: {
    color: theme.colors.textMuted,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.caption,
    fontWeight: theme.typography.weight.regular,
  },
  commentPreview: {
    gap: theme.spacing.xs,
    paddingTop: theme.spacing.sm,
    borderTopWidth: theme.border.width,
    borderTopColor: theme.colors.border,
  },
  inlineComment: {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.caption,
    fontWeight: theme.typography.weight.regular,
    lineHeight: theme.typography.lineHeight.caption,
  },
  inlineUsername: {
    color: theme.colors.text,
    fontFamily: theme.typography.family.semiBold,
    fontWeight: theme.typography.weight.semiBold,
  },
  viewComments: {
    alignSelf: "flex-start",
    paddingVertical: theme.spacing.xxs,
  },
  viewCommentsText: {
    color: theme.colors.textMuted,
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.caption,
    fontWeight: theme.typography.weight.medium,
  },
});
