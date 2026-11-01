import { useWindowDimensions } from "react-native";
import { breakpoints } from "./breakpoints";

export function useResponsiveLayout() {
  const { width } = useWindowDimensions();

  return {
    width,
    isDesktop: width >= breakpoints.desktop,
    isTablet: width >= breakpoints.tablet && width < breakpoints.desktop,
    isMobile: width < breakpoints.tablet,
  };
}
