import { useState, type ReactNode } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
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
}: FeedScreenProps) {
  const { width } = useResponsiveLayout();
  const horizontalPadding = width < 640 ? spacing.md : spacing.xl;

  return (
    <ScrollView
      contentContainerStyle={[
        styles.scrollContent,
        { paddingHorizontal: horizontalPadding },
      ]}
      style={styles.scroll}
    >
      <View style={styles.content}>
        <View style={styles.heading}>
          <Text accessibilityRole="header" style={styles.title}>
            {title}
          </Text>
          <Text style={styles.description}>{description}</Text>
        </View>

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
                <FeedCard key={`${item.kind}-${item.id}`} item={item} />
              ))}
            </View>
          ) : (
            <View accessibilityRole="summary" style={styles.emptyState}>
              <Text style={styles.emptyTitle}>{emptyTitle}</Text>
              <Text style={styles.emptyDescription}>{emptyDescription}</Text>
            </View>
          )}
        </AsyncState>
      </View>
    </ScrollView>
  );
}

function FeedCard({ item }: { item: FeedContent }) {
  const mediaUri = item.media?.kind === "image"
    ? item.media.uri
    : item.media?.thumbnailUri;
  const [mediaFailed, setMediaFailed] = useState(false);
  const title = item.kind === "long-lid" ? item.title : item.caption;
  const kindLabel = item.kind === "long-lid" ? "Long Lid" : item.kind === "lid" ? "Lid" : "Share";

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View accessibilityLabel={`${item.creatorId} profile`} style={styles.avatar}>
          <Text style={styles.avatarText}>
            {item.creatorId.slice(0, 1).toUpperCase()}
          </Text>
        </View>
        <View style={styles.creatorDetails}>
          <Text style={styles.creatorName}>@{item.creatorId}</Text>
          <Text style={styles.createdAt}>
            {new Date(item.createdAt).toLocaleString()}
          </Text>
        </View>
        <Text style={styles.kindLabel}>{kindLabel}</Text>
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
          <Text style={styles.mediaFallbackText}>Media preview unavailable</Text>
        </View>
      ) : null}

      <View style={styles.stats}>
        <Text style={styles.stat}>Likes {formatCount(item.stats.likes)}</Text>
        <Text style={styles.stat}>Comments {formatCount(item.stats.comments)}</Text>
        <Text style={styles.stat}>Views {formatCount(item.stats.views)}</Text>
        {item.kind === "share" ? (
          <Text style={styles.expiry}>
            {formatShareExpiry(item.expiresAt)}
          </Text>
        ) : null}
      </View>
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
  return value === null ? "Not available" : value.toLocaleString();
}

function formatShareExpiry(expiresAt: string) {
  const remainingMilliseconds = Date.parse(expiresAt) - Date.now();
  if (remainingMilliseconds <= 0) {
    return "Expired";
  }

  const remainingHours = Math.ceil(remainingMilliseconds / (60 * 60 * 1000));
  return `Expires in ${remainingHours}h`;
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
    gap: spacing.lg,
  },
  heading: {
    gap: spacing.xs,
  },
  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: "700",
  },
  description: {
    color: colors.textSecondary,
    fontSize: 15,
    lineHeight: 23,
  },
  list: {
    gap: spacing.lg,
  },
  card: {
    gap: spacing.md,
    padding: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: 16,
    backgroundColor: colors.surface,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  avatar: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 21,
    backgroundColor: colors.accentSoft,
  },
  avatarText: {
    color: colors.accent,
    fontSize: 16,
    fontWeight: "700",
  },
  creatorDetails: {
    flex: 1,
    gap: 2,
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
  kindLabel: {
    color: colors.accent,
    fontSize: 12,
    fontWeight: "700",
  },
  caption: {
    color: colors.textSecondary,
    fontSize: 15,
    lineHeight: 23,
  },
  media: {
    width: "100%",
    borderRadius: 12,
    backgroundColor: colors.surfaceHover,
  },
  landscapeMedia: {
    aspectRatio: 16 / 9,
  },
  portraitMedia: {
    aspectRatio: 4 / 5,
    maxWidth: 380,
    alignSelf: "center",
  },
  mediaFallback: {
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.md,
    borderRadius: 12,
    backgroundColor: colors.surfaceHover,
  },
  mediaFallbackText: {
    color: colors.textMuted,
    fontSize: 13,
  },
  stats: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.md,
  },
  stat: {
    color: colors.textMuted,
    fontSize: 12,
  },
  expiry: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: "600",
  },
  emptyState: {
    alignItems: "center",
    gap: spacing.sm,
    padding: spacing.xl,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: 16,
    backgroundColor: colors.surface,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "700",
    textAlign: "center",
  },
  emptyDescription: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
  },
  filter: {
    minHeight: 42,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: 10,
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
    fontSize: 13,
    fontWeight: "600",
  },
  selectedFilterText: {
    color: colors.accent,
  },
});
