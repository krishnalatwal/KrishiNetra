export default function HistoryList({ items, t, onSelect, onClear }) {
  if (items.length === 0) {
    return (
      <section className="mt-10">
        <h2 className="text-xl font-extrabold tracking-tight text-ink">
          {t.recentScans}
        </h2>
        <p className="mt-2 text-base text-ink-soft">{t.noHistory}</p>
      </section>
    )
  }

  return (
    <section className="mt-10">
      <div className="flex items-baseline justify-between">
        <h2 className="text-xl font-extrabold tracking-tight text-ink">
          {t.recentScans}
        </h2>
        <button
          type="button"
          onClick={onClear}
          className="text-sm font-semibold text-ink-soft transition hover:text-ink"
        >
          {t.clearHistory}
        </button>
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => onSelect(item)}
              className="block w-full overflow-hidden rounded-2xl bg-white text-left shadow-sm transition hover:shadow-md"
            >
              {item.thumb ? (
                <img
                  src={item.thumb}
                  alt={item.disease}
                  className="h-24 w-full object-cover"
                />
              ) : (
                <div className="flex h-24 w-full items-center justify-center bg-leaf-soft text-3xl">
                  🌿
                </div>
              )}
              <div className="p-3">
                <p className="text-sm font-bold leading-snug text-ink">
                  {item.disease}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-leaf">
                  {Math.round(item.confidence)}%
                </p>
                <p className="mt-0.5 text-xs text-ink-soft">
                  {new Date(item.date).toLocaleDateString(undefined, {
                    day: 'numeric',
                    month: 'short',
                  })}
                </p>
              </div>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
