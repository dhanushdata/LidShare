import { FeedScreen } from "@/components/feed/FeedScreen";
import { useHomeFeed } from "@/features/home/useHomeFeed";

export default function LidsRoute() {
  const { data, isPending, isError, refetch } = useHomeFeed({
    audience: "for-you",
    sortBy: "newest",
  });
  const lids = data?.filter(item => item.kind === "lid");

  return (
    <FeedScreen
      title="Lids"
      description="Quick films and fresh perspectives from people worth discovering."
      items={lids}
      loading={isPending}
      error={isError ? "Lids could not be loaded." : null}
      onRetry={() => {
        void refetch();
      }}
      emptyTitle="No Lids to watch yet"
      emptyDescription="Short-form videos from the community will appear here."
    />
  );
}
