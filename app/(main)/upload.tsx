import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import type { FeedContent } from "@/types/content";
import { colors, spacing } from "@/theme/tokens";

type ContentKind = FeedContent["kind"];

const formats: { kind: ContentKind; title: string; subtitle: string; icon: keyof typeof MaterialIcons.glyphMap }[] = [
  { kind: "share", title: "Share", subtitle: "Here for 24 hours", icon: "schedule" },
  { kind: "lid", title: "Lid", subtitle: "A quick video", icon: "play-circle-outline" },
  { kind: "long-lid", title: "Long Lid", subtitle: "Take your time", icon: "movie" },
];

export default function UploadRoute() {
  const [kind, setKind] = useState<ContentKind>("share");
  const [caption, setCaption] = useState("");
  const [previewVisible, setPreviewVisible] = useState(false);

  const title = kind === "long-lid" ? "Long Lid" : kind === "lid" ? "Lid" : "Share";

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
      style={styles.scroll}
    >
      <View style={styles.content}>
        <View style={styles.heading}>
          <Text style={styles.eyebrow}>MAKE SOMETHING YOURS</Text>
          <Text accessibilityRole="header" style={styles.title}>Create</Text>
          <Text style={styles.description}>
            Choose a format, add a thought, and make room for a new moment.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Choose your format</Text>
          <View style={styles.formatList}>
            {formats.map(format => {
              const selected = format.kind === kind;
              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  key={format.kind}
                  onPress={() => {
                    setKind(format.kind);
                    setPreviewVisible(false);
                  }}
                  style={[styles.format, selected && styles.selectedFormat]}
                >
                  <View style={[styles.formatIcon, selected && styles.selectedFormatIcon]}>
                    <MaterialIcons
                      color={selected ? colors.accent : colors.textMuted}
                      name={format.icon}
                      size={20}
                    />
                  </View>
                  <View style={styles.formatCopy}>
                    <Text style={styles.formatTitle}>{format.title}</Text>
                    <Text style={styles.formatSubtitle}>{format.subtitle}</Text>
                  </View>
                  {selected ? (
                    <MaterialIcons color={colors.accent} name="check-circle" size={19} />
                  ) : null}
                </Pressable>
              );
            })}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.sectionTitle}>Add a caption</Text>
            <TextInput
              accessibilityLabel="Caption"
              maxLength={280}
              multiline
              onChangeText={value => {
                setCaption(value);
                setPreviewVisible(false);
              }}
              placeholder="What would you like to share?"
              placeholderTextColor={colors.textMuted}
              style={styles.captionInput}
              textAlignVertical="top"
              value={caption}
            />
            <Text style={styles.characterCount}>{caption.length}/280</Text>
          </View>

          <View style={styles.mediaTile}>
            <View style={styles.mediaIcon}>
              <MaterialIcons color={colors.accent} name="add-photo-alternate" size={23} />
            </View>
            <View style={styles.mediaCopy}>
              <Text style={styles.mediaTitle}>Add a photo or video</Text>
              <Text style={styles.mediaDescription}>
                Your media library will be available when uploads are connected.
              </Text>
            </View>
          </View>

          {kind === "share" ? (
            <View style={styles.expiryNote}>
              <MaterialIcons color={colors.accent} name="schedule" size={17} />
              <Text style={styles.expiryText}>
                Your Share will disappear 24 hours after it is published.
              </Text>
            </View>
          ) : null}

          <Pressable
            accessibilityRole="button"
            onPress={() => setPreviewVisible(true)}
            style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
          >
            <Text style={styles.primaryButtonText}>Preview {title}</Text>
            <MaterialIcons color={colors.background} name="arrow-forward" size={18} />
          </Pressable>

          {previewVisible ? (
            <View accessibilityRole="summary" style={styles.previewNotice}>
              <MaterialIcons color={colors.accent} name="visibility" size={17} />
              <Text style={styles.previewText}>
                Preview only. This {title} has not been published.
                {caption.trim() ? ` '${caption.trim()}'` : " Add a caption to see how it reads."}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xl,
  },
  content: {
    width: "100%",
    maxWidth: 680,
    alignSelf: "center",
    gap: spacing.lg,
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
    letterSpacing: -1,
  },
  description: {
    color: colors.textSecondary,
    fontSize: 15,
    lineHeight: 23,
    maxWidth: 500,
  },
  card: {
    gap: spacing.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    backgroundColor: colors.surface,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "700",
  },
  formatList: {
    gap: spacing.xs,
  },
  format: {
    minHeight: 68,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    backgroundColor: colors.background,
  },
  selectedFormat: {
    borderColor: "rgba(47, 155, 255, 0.6)",
    backgroundColor: "#0B1520",
  },
  formatIcon: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: colors.surfaceHover,
  },
  selectedFormatIcon: {
    backgroundColor: colors.accentSoft,
  },
  formatCopy: {
    flex: 1,
    gap: 3,
  },
  formatTitle: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "700",
  },
  formatSubtitle: {
    color: colors.textMuted,
    fontSize: 12,
  },
  fieldGroup: {
    gap: spacing.sm,
  },
  captionInput: {
    minHeight: 118,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    color: colors.text,
    backgroundColor: colors.background,
    fontSize: 15,
    lineHeight: 23,
  },
  characterCount: {
    alignSelf: "flex-end",
    color: colors.textMuted,
    fontSize: 11,
  },
  mediaTile: {
    minHeight: 84,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    padding: spacing.md,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "rgba(255,255,255,0.18)",
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.02)",
  },
  mediaIcon: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    backgroundColor: colors.accentSoft,
  },
  mediaCopy: {
    flex: 1,
    gap: 5,
  },
  mediaTitle: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "700",
  },
  mediaDescription: {
    color: colors.textMuted,
    fontSize: 11,
    lineHeight: 16,
  },
  expiryNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    padding: spacing.sm,
    borderRadius: 12,
    backgroundColor: colors.accentSoft,
  },
  expiryText: {
    flex: 1,
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  primaryButton: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    borderRadius: 14,
    backgroundColor: colors.accent,
  },
  primaryButtonText: {
    color: colors.background,
    fontSize: 14,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.8,
  },
  previewNotice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.xs,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.background,
  },
  previewText: {
    flex: 1,
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
});
