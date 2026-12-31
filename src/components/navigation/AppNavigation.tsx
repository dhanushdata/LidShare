import type { PropsWithChildren } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, usePathname, type Href } from "expo-router";
import {
  Bell,
  CirclePlay,
  Clapperboard,
  Clock3,
  Home,
  MessageCircle,
  Plus,
  Search,
  Settings2,
  UserRound,
  type LucideIcon,
} from "lucide-react-native";
import { GlassCard } from "@/components/dashboard/GlassCard";
import { NavItem } from "@/components/navigation/NavItem";
import { theme } from "@/theme/theme";
import { useResponsiveLayout } from "@/design-system/useResponsiveLayout";

type NavigationItem = {
  label: string;
  href: Href;
  icon: LucideIcon;
};

const navigationItems = [
  { label: "Home", href: "/", icon: Home },
  { label: "Lids", href: "/lids", icon: CirclePlay },
  { label: "Create", href: "/upload", icon: Plus },
  { label: "Shares", href: "/shares", icon: Clock3 },
  { label: "Profile", href: "/profiles/demo", icon: UserRound },
  { label: "Long Lids", href: "/long-lids", icon: Clapperboard },
  { label: "Search", href: "/search", icon: Search },
  { label: "Notifications", href: "/notifications", icon: Bell },
  { label: "Messages", href: "/messages", icon: MessageCircle },
  { label: "Settings", href: "/settings", icon: Settings2 },
] satisfies readonly NavigationItem[];

const mobileItems = [
  { label: "Home", href: "/", icon: Home },
  { label: "Shares", href: "/shares", icon: Clock3 },
  { label: "Lids", href: "/lids", icon: CirclePlay },
  { label: "Long Lids", href: "/long-lids", icon: Clapperboard },
  { label: "Search", href: "/search", icon: Search },
] satisfies readonly NavigationItem[];

const mobileHeaderItems = [
  { label: "Notifications", href: "/notifications", icon: Bell },
  { label: "Messages", href: "/messages", icon: MessageCircle },
] satisfies readonly NavigationItem[];

export function AppNavigation({ children }: PropsWithChildren) {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const { isDesktop, isTablet, isMobile } = useResponsiveLayout();
  const mobileBottomOffset = Math.max(insets.bottom, theme.spacing.xs);

  return (
    <View style={styles.app}>
      {isDesktop ? (
        <View style={[styles.sidebar, { paddingTop: insets.top + theme.spacing.lg }]}>
          <ProfileShortcut pathname={pathname} />
          <NavigationList items={navigationItems} pathname={pathname} vertical />
          <View style={styles.sidebarFoot}>
            <Text style={styles.sidebarFootLabel}>A LITTLE ROOM FOR RIGHT NOW</Text>
          </View>
        </View>
      ) : (
        <View style={[styles.header, { paddingTop: insets.top + theme.spacing.sm }]}>
          <ProfileShortcut pathname={pathname} />
          {isMobile ? (
            <View pointerEvents="none" style={styles.headerBrandContainer}>
              <Text style={styles.headerBrand}>
                <Text style={styles.headerBrandAccent}>Lid</Text>
                Share
              </Text>
            </View>
          ) : null}
          {isTablet ? <NavigationList items={navigationItems} pathname={pathname} /> : null}
          {isMobile ? (
            <View style={styles.headerActions}>
              {mobileHeaderItems.map(({ label, href, icon: Icon }) => {
                const active = isActive(pathname, href);
                return (
                  <Pressable
                    accessibilityLabel={label}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    key={String(href)}
                    onPress={() => router.push(href)}
                    style={({ pressed }) => [
                      styles.headerAction,
                      active && styles.activeHeaderAction,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Icon
                      color={active ? theme.colors.accent1 : theme.colors.textSecondary}
                      size={theme.layout.iconSize + 2}
                      strokeWidth={theme.border.iconStrokeWidth}
                    />
                  </Pressable>
                );
              })}
            </View>
          ) : null}
        </View>
      )}

      <View
        style={[
          styles.main,
          !isDesktop && { paddingTop: insets.top + theme.layout.headerHeight },
          isMobile && {
            paddingBottom: theme.layout.mobileNavItemHeight + mobileBottomOffset,
          },
        ]}
      >
        {children}
        {isMobile ? (
          <GlassCard
            style={[
              styles.floatingNavBar,
              { bottom: mobileBottomOffset },
            ]}
          >
            <View style={styles.mobileNavItems}>
              {mobileItems.map(({ label, href, icon: Icon }) => {
                const active = isActive(pathname, href);
                return (
                  <Pressable
                    accessibilityLabel={label}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    key={String(href)}
                    onPress={() => router.push(href)}
                    style={({ pressed }) => [
                      styles.mobileNavButton,
                      active && styles.activeMobileNavButton,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Icon
                      color={active ? theme.colors.text : theme.colors.textSecondary}
                      size={theme.layout.iconSize + 4}
                      strokeWidth={theme.border.iconStrokeWidth}
                    />
                  </Pressable>
                );
              })}
            </View>
          </GlassCard>
        ) : null}
      </View>
    </View>
  );
}

function ProfileShortcut({ pathname }: { pathname: string }) {
  const href = "/profiles/demo";
  const active = isActive(pathname, href);

  return (
    <Pressable
      accessibilityLabel="Profile"
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={() => router.push(href)}
      style={({ pressed }) => [
        styles.headerAction,
        active && styles.activeHeaderAction,
        pressed && styles.pressed,
      ]}
    >
      <UserRound
        color={active ? theme.colors.accent1 : theme.colors.textSecondary}
        size={theme.layout.iconSize + 2}
        strokeWidth={theme.border.iconStrokeWidth}
      />
    </Pressable>
  );
}

function NavigationList({
  items,
  pathname,
  vertical = false,
}: {
  items: readonly NavigationItem[];
  pathname: string;
  vertical?: boolean;
}) {
  const contents = items.map(item => (
    <NavItem
      key={String(item.href)}
      active={isActive(pathname, item.href)}
      icon={item.icon}
      label={item.label}
      onPress={() => router.push(item.href)}
      vertical={vertical}
    />
  ));

  if (vertical) {
    return <View style={styles.verticalNavigation}>{contents}</View>;
  }

  return (
    <ScrollView
      contentContainerStyle={styles.horizontalNavigation}
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.horizontalScroll}
    >
      {contents}
    </ScrollView>
  );
}

function isActive(pathname: string, href: Href) {
  const route = String(href);
  return route === "/"
    ? pathname === "/"
    : pathname === route || pathname.startsWith(`${route}/`);
}

const styles = StyleSheet.create({
  app: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: theme.colors.bg,
  },
  sidebar: {
    width: theme.layout.sidebarWidth,
    paddingHorizontal: theme.spacing.md,
    paddingBottom: theme.spacing.lg,
    borderRightWidth: theme.border.width,
    borderRightColor: theme.colors.border,
    backgroundColor: theme.colors.bg,
    gap: theme.spacing.xl,
  },
  header: {
    position: "absolute",
    zIndex: theme.layers.header,
    top: 0,
    left: 0,
    right: 0,
    minHeight: theme.layout.headerHeight,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
    backgroundColor: theme.colors.bg,
    borderBottomWidth: theme.border.width,
    borderBottomColor: theme.colors.border,
  },
  headerBrandContainer: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  headerBrand: {
    color: theme.colors.text,
    fontFamily: "Syne_800ExtraBold",
    fontSize: theme.typography.size.title,
    letterSpacing: theme.typography.letterSpacing.tight,
  },
  headerBrandAccent: {
    color: theme.colors.accent1,
  },
  headerAction: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: theme.border.width,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.xs,
    marginLeft: "auto",
  },
  activeHeaderAction: {
    borderColor: "rgba(96,165,250,0.42)",
    backgroundColor: "rgba(59,130,246,0.16)",
  },
  main: {
    flex: 1,
    minWidth: 0,
    backgroundColor: theme.colors.bg,
  },
  verticalNavigation: {
    gap: theme.spacing.xs,
  },
  horizontalNavigation: {
    flexGrow: 0,
    alignItems: "center",
    gap: theme.spacing.xxs,
  },
  horizontalScroll: {
    flex: 1,
    minWidth: 0,
  },
  sidebarFoot: {
    marginTop: "auto",
    paddingHorizontal: theme.spacing.sm,
  },
  sidebarFootLabel: {
    color: theme.colors.textMuted,
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.micro,
    fontWeight: theme.typography.weight.medium,
    letterSpacing: theme.typography.letterSpacing.label,
  },
  floatingNavBar: {
    position: "absolute",
    zIndex: theme.layers.bottomBar,
    left: theme.spacing.md,
    right: theme.spacing.md,
    padding: theme.spacing.xxs,
    borderRadius: theme.radius.full,
  },
  mobileNavItems: {
    minHeight: theme.layout.mobileNavItemHeight - theme.spacing.xxs * 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    gap: theme.spacing.xxs,
  },
  mobileNavButton: {
    flex: 1,
    height: theme.layout.mobileNavItemHeight - theme.spacing.xxs * 2,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: theme.border.width,
    borderColor: "transparent",
    borderRadius: theme.radius.full,
  },
  activeMobileNavButton: {
    borderColor: "rgba(96,165,250,0.28)",
    backgroundColor: "rgba(59,130,246,0.18)",
  },
  pressed: {
    transform: [{ scale: theme.motion.pressScale }],
  },
});
