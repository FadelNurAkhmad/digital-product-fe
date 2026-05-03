export type LessonItem = {
  title: string;
  duration: string;
  yt: string;
  desc?: string;
  isDone?: boolean;
  product_id?: string;
  uuid?: string;
};

export type CourseSection = {
  title: string;
  meta: string;
  open?: boolean;
  items: LessonItem[];
};
