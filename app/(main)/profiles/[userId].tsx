import { useLocalSearchParams } from "expo-router";
import { ScreenPlaceholder } from "@/components/ScreenPlaceholder";

export default function ProfileRoute() {
  const { userId } = useLocalSearchParams<{ userId: string }>();

  return (
    <ScreenPlaceholder
      title="Profile"
      description={`Profile route scaffold for ${userId}.`}
    />
  );
}
