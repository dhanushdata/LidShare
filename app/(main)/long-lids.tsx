import { FeedScreen } from "@/components/feed/FeedScreen";
import { mockLongLidPreviews } from "@/mocks/content";

export default function LongLidsRoute() {
  return (
    <FeedScreen
      title="Long Lids"
      description="Take the longer route. Thoughtful videos and stories, made to settle into."
      items={mockLongLidPreviews}
      loading={false}
      emptyTitle="Long Lids are on their way"
      emptyDescription="Long-form films from the community will appear here."
    />
  );
}
