export type DemoVideo = {
  id: string;
  title: string;
  caption: string;
  creator: string;
  username?: string;
  avatarUri?: string;
  videoUri: string;
  posterUri: string;
  views: number;
  likes: number;
  durationLabel: string;
};

export const demoLids: readonly DemoVideo[] = [
  {
    id: "lid-flower",
    title: "A little color, one moment at a time.",
    caption: "A short sample clip to try the vertical Lid player.",
    creator: "LidShare Demo",
    username: "lidshare_demo",
    avatarUri: "https://i.pravatar.cc/100?img=23",
    videoUri: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
    posterUri: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=900&q=80",
    views: 1280,
    likes: 94,
    durationLabel: "0:22",
  },
  {
    id: "lid-bunny",
    title: "A small story, told in motion.",
    caption: "Swipe up to move through the Lid demo feed.",
    creator: "LidShare Studio",
    username: "lidshare_studio",
    avatarUri: "https://i.pravatar.cc/100?img=11",
    videoUri: "https://media.w3.org/2010/05/bunny/trailer.mp4",
    posterUri: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=900&q=80",
    views: 860,
    likes: 62,
    durationLabel: "0:33",
  },
  {
    id: "lid-sintel",
    title: "A moment from a bigger story.",
    caption: "Demo clips only — no real posts or creator data.",
    creator: "LidShare Demo",
    username: "lidshare_demo",
    avatarUri: "https://i.pravatar.cc/100?img=47",
    videoUri: "https://media.w3.org/2010/05/sintel/trailer.mp4",
    posterUri: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=900&q=80",
    views: 2140,
    likes: 173,
    durationLabel: "0:52",
  },
];

export const demoLongLids: readonly DemoVideo[] = [
  {
    id: "long-lid-sintel",
    title: "A Sample Story in Motion",
    caption: "A sample video for the Long Lid viewing experience.",
    creator: "LidShare Studio",
    videoUri: "https://media.w3.org/2010/05/sintel/trailer.mp4",
    posterUri: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1400&q=85",
    views: 6400,
    likes: 482,
    durationLabel: "0:52",
  },
  {
    id: "long-lid-bunny",
    title: "A Quiet World, One Frame at a Time",
    caption: "A second sample video to try the Long Lid player controls.",
    creator: "LidShare Demo",
    videoUri: "https://media.w3.org/2010/05/bunny/trailer.mp4",
    posterUri: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1400&q=85",
    views: 12800,
    likes: 936,
    durationLabel: "0:33",
  },
];
