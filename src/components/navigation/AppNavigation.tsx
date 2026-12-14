import { useState, type PropsWithChildren } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, usePathname, type Href } from "expo-router";
import {
  Bell,
  CirclePlay,
  Clapperboard,
  Clock3,
  Ellipsis,
  Home,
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
  { label: "Settings", href: "/settings", icon: Settings2 },
] satisfies readonly NavigationItem[];

const mobileItems = navigationItems.slice(0, 4);
const moreItems = navigationItems.slice(4);

export function AppNavigation({ children }: PropsWithChildren) {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const { isDesktop, isTablet, isMobile } = useResponsiveLayout();

  return (
    <View style={styles.app}>
      {isDesktop ? (
        <View style={[styles.sidebar, { paddingTop: insets.top + theme.spacing.lg }]}>
          <Brand />
          <NavigationList items={navigationItems} pathname={pathname} vertical />
          <View style={styles.sidebarFoot}>
            <Text style={styles.sidebarFootLabel}>A LITTLE ROOM FOR RIGHT NOW</Text>
          </View>
        </View>
      ) : (
        <View style={[styles.header, { paddingTop: insets.top + theme.spacing.sm }]}>
          <Brand compact />
          {isTablet ? <NavigationList items={navigationItems} pathname={pathname} /> : null}
        </View>
      )}

      <View
        style={[
          styles.main,
          !isDesktop && { paddingTop: insets.top + theme.layout.headerHeight },
          isMobile && {
            paddingBottom: theme.layout.bottomBarHeight + insets.bottom,
          },
        ]}
      >
        {children}
        {isMobile ? (
          <>
            {moreOpen ? (
              <GlassCard style={[styles.moreMenu, { bottom: theme.layout.bottomBarHeight + insets.bottom }]}>
                <NavigationList
                  items={moreItems}
                  pathname={pathname}
                  vertical
                  onNavigate={() => setMoreOpen(false)}
                />
              </GlassCard>
            ) : null}
            <View
              style={[
                styles.bottomBar,
                { paddingBottom: Math.max(insets.bottom, theme.spacing.xs) },
              ]}
            >
              <NavigationList
                items={mobileItems}
                pathname={pathname}
                onNavigate={() => setMoreOpen(false)}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: moreOpen || moreItems.some(item => isActive(pathname, item.href)) }}
                onPress={() => setMoreOpen(open => !open)}
                style={({ pressed }) => [styles.moreButton, pressed && styles.pressed]}
              >
                <Ellipsis
                  color={moreOpen ? theme.colors.text : theme.colors.textSecondary}
                  size={theme.layout.iconSize}
                  strokeWidth={theme.border.iconStrokeWidth}
                />
                <Text style={[styles.moreLabel, moreOpen && styles.moreActiveLabel]}>More</Text>
              </Pressable>
            </View>
          </>
        ) : null}
      </View>
    </View>
  );
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <View style={[styles.brand, compact && styles.compactBrand]}>
      <BrandMark />
      {!compact ? <Text style={styles.brandName}>LidShare</Text> : null}
    </View>
  );
}

function BrandMark() {
  return (
    <Image
      accessibilityLabel="LidShare logo"
      resizeMode="contain"
      source={require("../../../assets/branding/lidshare-mark.png")}
      style={styles.logo}
    />
  );
}

function NavigationList({
  items,
  pathname,
  vertical = false,
  onNavigate,
}: {
  items: readonly NavigationItem[];
  pathname: string;
  vertical?: boolean;
  onNavigate?: () => void;
}) {
  const contents = items.map(item => (
    <NavItem
      key={String(item.href)}
      active={isActive(pathname, item.href)}
      icon={item.icon}
      label={item.label}
      onPress={() => {
        onNavigate?.();
        router.push(item.href);
      }}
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
  brand: {
    minHeight: theme.layout.headerHeight,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
  },
  compactBrand: {
    flexShrink: 0,
  },
  logo: {
    width: theme.layout.logoImageSize,
    height: theme.layout.logoImageSize,
  },
  brandName: {
    color: theme.colors.text,
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.lead,
    fontWeight: theme.typography.weight.bold,
    letterSpacing: theme.typography.letterSpacing.tight,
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
  bottomBar: {
    position: "absolute",
    zIndex: theme.layers.bottomBar,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingTop: theme.spacing.xxs,
    paddingHorizontal: theme.spacing.xxs,
    backgroundColor: theme.colors.sheet,
    borderTopWidth: theme.border.width,
    borderTopColor: theme.colors.border,
  },
  moreButton: {
    minWidth: theme.layout.mobileNavItemWidth,
    minHeight: theme.layout.mobileNavItemHeight,
    alignItems: "center",
    justifyContent: "center",
    gap: theme.spacing.xxs,
    borderRadius: theme.radius.md,
  },
  moreLabel: {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.micro,
    fontWeight: theme.typography.weight.medium,
  },
  moreActiveLabel: {
    color: theme.colors.text,
  },
  pressed: {
    transform: [{ scale: theme.motion.pressScale }],
  },
  moreMenu: {
    position: "absolute",
    zIndex: theme.layers.menu,
    right: theme.spacing.md,
    padding: theme.spacing.xs,
    borderRadius: theme.radius.lg,
  },
});
