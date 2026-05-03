export type TabKey = 'overview' | 'curriculum' | 'instructor' | 'reviews';

export default function Tabs({
                               current,
                               category,
                               onChange,
                             }: {
  current: TabKey;
  onChange: (t: TabKey) => void;
  category: 'course' | 'ebook' | 'webinar';
}) {
  const base = 'tab-btn px-4 py-2 rounded-full bg-gray-100 dark:bg-gray-900 transition';
  const active = 'bg-primary text-white';

  const Btn = ({ k, label }: { k: TabKey; label: string }) => (
    <button
      style={{ cursor: 'pointer' }}
      onClick={() => onChange(k)}
      className={current === k ? `tab-btn px-4 py-2 rounded-full ${active}` : base}
    >
      {label}
    </button>
  );

  return (
    <div className="flex flex-wrap gap-3 text-sm">
      <Btn k="overview" label="Overview" />
      {category === 'course' && (
        <Btn k="curriculum" label="Kurikulum" />
      )}
      <Btn k="instructor" label="Mentor" />
      {category !== 'webinar' && (
        <Btn k="reviews" label="Ulasan" />
      )}
    </div>
  );
}
