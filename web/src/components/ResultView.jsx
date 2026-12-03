import { isHealthy } from '../lib/i18n'

function ConfidenceBar({ value, tone }) {
  const pct = Math.max(2, Math.min(100, Math.round(value)))
  const color =
    tone === 'healthy'
      ? 'bg-leaf-bright'
      : pct >= 70
        ? 'bg-leaf'
        : 'bg-amber-warn'
  return (
    <div className="h-3 w-full overflow-hidden rounded-full bg-stone-200">
      <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
    </div>
  )
}

export default function ResultView({
  photoUrl,
  predictions,
  t,
  onDownload,
  onCopy,
  onScanAnother,
  copyState,
}) {
  const top = predictions[0]
  const rest = predictions.slice(1)
  const healthy = isHealthy(top.disease)

  return (
    <div className="overflow-hidden rounded-3xl bg-white shadow-sm">
      <div className="grid gap-0 sm:grid-cols-[280px_1fr]">
        <div className="relative h-56 sm:h-full sm:min-h-72">
          <img
            src={photoUrl}
            alt="Leaf that was scanned"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <span
            className={`absolute left-4 top-4 rounded-full px-4 py-1.5 text-sm font-bold text-white shadow ${
              healthy ? 'bg-leaf-bright' : 'bg-amber-warn'
            }`}
          >
            {healthy ? '✓ Healthy leaf' : '! Disease found'}
          </span>
        </div>

        <div className="p-6 sm:p-8">
          <p className="text-sm font-bold uppercase tracking-widest text-leaf">
            {t.diagnosis}
          </p>
          <h2 className="mt-1 text-3xl font-extrabold leading-tight tracking-tight text-ink">
            {top.disease}
          </h2>

          <div className="mt-4">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold text-ink-soft">
                {t.confidence}
              </span>
              <span className="text-2xl font-extrabold text-ink">
                {Math.round(top.confidence)}%
              </span>
            </div>
            <div className="mt-2">
              <ConfidenceBar
                value={top.confidence}
                tone={healthy ? 'healthy' : 'disease'}
              />
            </div>
          </div>

          <div className="mt-6 rounded-2xl bg-leaf-soft/60 p-4">
            <p className="text-sm font-bold uppercase tracking-widest text-leaf">
              {t.treatment}
            </p>
            <p className="mt-1.5 text-lg leading-relaxed text-ink">
              {top.treatment}
            </p>
          </div>

          {healthy && (
            <p className="mt-4 text-base leading-relaxed text-ink-soft">
              {t.healthyNote}
            </p>
          )}

          {rest.length > 0 && (
            <div className="mt-6">
              <p className="text-sm font-bold uppercase tracking-widest text-ink-soft">
                {t.otherPossibilities}
              </p>
              <ul className="mt-3 space-y-3">
                {rest.map((p) => (
                  <li key={p.disease}>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-base font-semibold text-ink">
                        {p.disease}
                      </span>
                      <span className="text-base font-bold text-ink-soft">
                        {Math.round(p.confidence)}%
                      </span>
                    </div>
                    <div className="mt-1">
                      <ConfidenceBar value={p.confidence} tone="other" />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onDownload}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-leaf px-6 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-green-900"
            >
              ↓ {t.downloadCard}
            </button>
            <button
              type="button"
              onClick={onCopy}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border-2 border-leaf px-6 py-3.5 text-base font-bold text-leaf transition hover:bg-leaf-soft"
            >
              {copyState === 'done' ? `✓ ${t.copied}` : t.copySummary}
            </button>
          </div>
          {copyState === 'failed' && (
            <p className="mt-3 text-center text-sm text-amber-warn">{t.copyFailed}</p>
          )}

          <button
            type="button"
            onClick={onScanAnother}
            className="mt-4 w-full rounded-full py-2.5 text-base font-semibold text-ink-soft transition hover:text-ink"
          >
            {t.scanAnother} →
          </button>
        </div>
      </div>
    </div>
  )
}
