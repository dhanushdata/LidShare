import { useQuery } from "@tanstack/react-query";
import { useAppServices } from "@/providers/ServicesProvider";
import type { HomeFeedOptions } from "@/types/content";

export function useHomeFeed(options: HomeFeedOptions) {
  const { feed } = useAppServices();

  return useQuery({
    queryKey: ["home-feed", options.audience, options.sortBy],
    queryFn: () => feed.getHomeFeed(options),
  });
}
