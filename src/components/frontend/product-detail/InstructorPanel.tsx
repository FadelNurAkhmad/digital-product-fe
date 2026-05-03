export default function InstructorPanel({author}: {author: any}) {
  return (
    <section data-panel="instructor">
      <h3 className="font-semibold text-lg">Tentang Instruktur</h3>
      <div className="mt-3 flex items-center gap-4 p-5 rounded-2xl border border-gray-200 dark:border-gray-800">
        <img
          className="w-16 h-16 rounded-full object-cover"
          src={author.photo ? author.photo : 'https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=128&q=80'}
          alt={author.name}
        />
        <div>
          <div className="font-semibold">{author.name}</div>
          <div className="text-sm text-gray-500">
            {author.profession}
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            {author.bio}
          </p>
        </div>
      </div>
    </section>
  );
}
