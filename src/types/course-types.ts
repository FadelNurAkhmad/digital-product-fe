export type Lesson = {
  title: string;
  duration: string; // mm:ss
  yt: string; // youtube id
  desc?: string;
};

export type Section = {
  title: string;
  meta: string; // e.g. "3 materi • 24:00"
  open?: boolean;
  items: Lesson[];
};
