import { Slot } from "expo-router";
import { AppNavigation } from "@/components/navigation/AppNavigation";

export default function MainLayout() {
  return (
    <AppNavigation>
      <Slot />
    </AppNavigation>
  );
}
