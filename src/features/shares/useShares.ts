import { useQuery } from "@tanstack/react-query";
import { useAppServices } from "@/providers/ServicesProvider";
import type { FeedSort } from "@/types/content";

export function useShares(sortBy: FeedSort = "newest") {
  const { feed } = useAppServices();

  return useQuery({
    queryKey: ["shares", sortBy],
    queryFn: () => feed.getShares(sortBy),
  });
}
