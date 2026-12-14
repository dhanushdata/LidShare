export function formatRelativeTime(createdAt: string, short = false) {
  const elapsedMinutes = Math.max(
    0,
    Math.floor((Date.now() - Date.parse(createdAt)) / 60_000),
  );
  if (elapsedMinutes < 1) return short ? "now" : "Just now";
  if (elapsedMinutes < 60) return `${elapsedMinutes}m${short ? "" : " ago"}`;

  const elapsedHours = Math.floor(elapsedMinutes / 60);
  if (elapsedHours < 24) return `${elapsedHours}h${short ? "" : " ago"}`;

  const elapsedDays = Math.floor(elapsedHours / 24);
  return `${elapsedDays}d${short ? "" : " ago"}`;
}
