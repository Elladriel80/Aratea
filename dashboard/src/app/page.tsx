import { getDict } from "@/lib/i18n";

export default async function HomePage() {
  const { tracks } = await getDict();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-mono font-semibold mb-2">{tracks.title}</h1>
        <p className="text-muted max-w-2xl">{tracks.intro}</p>
      </div>

      <ul className="space-y-4">
        {tracks.items.map((track) => (
          <li
            key={track.title}
            className="rounded-md border border-border bg-panel p-5"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h2 className="text-lg font-semibold">{track.title}</h2>
              <span
                className={`font-mono text-sm ${track.active ? "text-ok" : "text-muted"}`}
              >
                {track.status}
              </span>
            </div>
            <ul className="mt-3 space-y-1 text-sm">
              {track.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            {track.limit && (
              <p className="mt-3 text-sm text-warn">
                {tracks.limit_label} {track.limit}
              </p>
            )}
          </li>
        ))}
      </ul>

      <p className="text-xs text-muted font-mono">{tracks.updated}</p>
    </div>
  );
}
