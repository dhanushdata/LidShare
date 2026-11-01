import { useState, type PropsWithChildren } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, usePathname, type Href } from "expo-router";
import { colors, layout, spacing } from "@/design-system/tokens";
import { useResponsiveLayout } from "@/design-system/useResponsiveLayout";

type NavigationItem = {
  label: string;
  href: Href;
};

const navigationItems = [
  { label: "Home", href: "/" },
  { label: "Lids", href: "/lids" },
  { label: "Long Lids", href: "/long-lids" },
  { label: "Shares", href: "/shares" },
  { label: "Search", href: "/search" },
  { label: "Notifications", href: "/notifications" },
  { label: "Create", href: "/upload" },
  { label: "Profile", href: "/profiles/demo" },
  { label: "Settings", href: "/settings" },
] as const satisfies readonly NavigationItem[];

const mobileItems = navigationItems.slice(0, 4);

export function AppNavigation({ children }: PropsWithChildren) {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const { isDesktop, isTablet, isMobile } = useResponsiveLayout();

  return (
    <View style={styles.app}>
      {isDesktop ? (
        <View style={[styles.sidebar, { paddingTop: insets.top + spacing.lg }]}>
          <Brand />
          <NavigationList
            items={navigationItems}
            pathname={pathname}
            vertical
          />
        </View>
      ) : (
        <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
          <Brand compact />
          {isTablet ? (
            <NavigationList items={navigationItems} pathname={pathname} />
          ) : null}
        </View>
      )}

      <View
        style={[
          styles.main,
          !isDesktop && { paddingTop: insets.top + 68 },
          isMobile && { paddingBottom: 68 + insets.bottom },
        ]}
      >
        {children}
        {isMobile ? (
          <>
            {moreOpen ? (
              <View style={[styles.moreMenu, { bottom: 64 + insets.bottom }]}>
                <NavigationList
                  items={navigationItems.slice(4)}
                  pathname={pathname}
                  vertical
                  onNavigate={() => setMoreOpen(false)}
                />
              </View>
            ) : null}
            <View
              style={[
                styles.bottomBar,
                { paddingBottom: Math.max(insets.bottom, spacing.sm) },
              ]}
            >
              <NavigationList
                items={mobileItems}
                pathname={pathname}
                onNavigate={() => setMoreOpen(false)}
              />
              <NavButton
                active={moreOpen || navigationItems.slice(4).some(item => isActive(pathname, item.href))}
                label="More"
                onPress={() => setMoreOpen(open => !open)}
              />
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
      <Image
        accessibilityLabel="LidShare logo"
        source={require("../../../assets/branding/lidshare-icon.png")}
        style={styles.logo}
      />
      {!compact ? <Text style={styles.brandName}>LidShare</Text> : null}
    </View>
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
    <NavButton
      key={String(item.href)}
      active={isActive(pathname, item.href)}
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

function NavButton({
  active,
  label,
  onPress,
  vertical = false,
}: {
  active: boolean;
  label: string;
  onPress: () => void;
  vertical?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={({ hovered, pressed }) => [
        styles.navButton,
        vertical && styles.verticalNavButton,
        active && styles.activeNavButton,
        hovered && styles.hoveredNavButton,
        pressed && styles.pressedNavButton,
      ]}
    >
      <Text style={[styles.navLabel, active && styles.activeNavLabel]}>
        {label}
      </Text>
    </Pressable>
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
    backgroundColor: colors.background,
  },
  sidebar: {
    width: layout.sidebarWidth,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.lg,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: colors.border,
    backgroundColor: colors.surface,
    gap: spacing.xl,
  },
  brand: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  compactBrand: {
    flexShrink: 0,
  },
  logo: {
    width: 36,
    height: 36,
    borderRadius: 10,
  },
  brandName: {
    color: colors.text,
    fontSize: 19,
    fontWeight: "700",
  },
  header: {
    position: "absolute",
    zIndex: 2,
    top: 0,
    left: 0,
    right: 0,
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.background,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  main: {
    flex: 1,
    minWidth: 0,
    backgroundColor: colors.background,
  },
  verticalNavigation: {
    gap: spacing.xs,
  },
  horizontalNavigation: {
    flexGrow: 0,
    alignItems: "center",
    gap: spacing.xs,
  },
  horizontalScroll: {
    flex: 1,
    minWidth: 0,
  },
  navButton: {
    minHeight: 42,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    borderRadius: 12,
  },
  verticalNavButton: {
    alignItems: "flex-start",
    minHeight: 46,
    paddingHorizontal: spacing.md,
  },
  activeNavButton: {
    backgroundColor: colors.accentSoft,
  },
  hoveredNavButton: {
    backgroundColor: colors.surfaceHover,
  },
  pressedNavButton: {
    opacity: 0.75,
  },
  navLabel: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: "500",
  },
  activeNavLabel: {
    color: colors.accent,
    fontWeight: "700",
  },
  bottomBar: {
    position: "absolute",
    zIndex: 3,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingTop: spacing.xs,
    paddingHorizontal: spacing.xs,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  moreMenu: {
    position: "absolute",
    zIndex: 4,
    right: spacing.md,
    padding: spacing.xs,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: 14,
    backgroundColor: colors.surface,
    shadowColor: "#000000",
    shadowOpacity: 0.28,
    shadowRadius: 18,
    elevation: 8,
  },
});
