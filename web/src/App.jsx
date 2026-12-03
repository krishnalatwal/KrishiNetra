import { useEffect, useRef, useState } from 'react'
import UploadZone from './components/UploadZone'
import ResultView from './components/ResultView'
import HistoryList from './components/HistoryList'
import HowItWorks from './components/HowItWorks'
import { MAX_FILE_BYTES, predict, wakeUp } from './lib/api'
import { STRINGS, isHealthy } from './lib/i18n'
import {
  addToHistory,
  clearHistory,
  loadHistory,
  makeThumbnail,
} from './lib/history'
import { buildShareText, downloadResultCard } from './lib/shareCard'

function LeafMark({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M11 20A7 7 0 0 1 4 13c0-4.5 3.5-8.5 9.5-9.5C18 3 20 3 20 3s-.5 7-4.5 11.5C12.5 17.5 11 20 11 20Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M4 21c4-3 7-6 9-10"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  )
}

export default function App() {
  const [lang, setLang] = useState('en')
  const [stage, setStage] = useState('idle') // idle | analysing | result | error
  const [photoUrl, setPhotoUrl] = useState(null)
  const [photoFile, setPhotoFile] = useState(null)
  const [results, setResults] = useState(null) // { en, hi } each { predictions }
  const [errorKey, setErrorKey] = useState(null)
  const [history, setHistory] = useState(() => loadHistory())
  const [copyState, setCopyState] = useState('idle') // idle | done | failed
  const resultRef = useRef(null)

  const t = STRINGS[lang]

  // Warm the free-tier server as soon as the page opens.
  useEffect(() => {
    wakeUp()
  }, [])

  useEffect(() => {
    if (stage === 'result' || stage === 'error') {
      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [stage])

  // Clean up old object URLs when a new photo arrives.
  useEffect(() => {
    return () => {
      if (photoUrl) URL.revokeObjectURL(photoUrl)
    }
  }, [photoUrl])

  async function handleFile(file) {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setErrorKey('errNotImage')
      setStage('error')
      return
    }
    if (file.size > MAX_FILE_BYTES) {
      setErrorKey('errTooLarge')
      setStage('error')
      return
    }
    setCopyState('idle')
    setErrorKey(null)
    setPhotoFile(file)
    setPhotoUrl((old) => {
      if (old) URL.revokeObjectURL(old)
      return URL.createObjectURL(file)
    })
    setStage('analysing')

    try {
      // English first, then Hindi — both cached so the toggle is instant.
      const en = await predict(file, 'en')
      const hi = await predict(file, 'hi')
      const both = { en, hi }
      setResults(both)

      const top = en.predictions[0]
      const thumb = await makeThumbnail(file)
      setHistory(
        addToHistory({
          id: `${Date.now()}`,
          date: new Date().toISOString(),
          disease: top.disease,
          confidence: top.confidence,
          treatment: top.treatment,
          thumb,
          photoUrl: null,
          results: both,
        }),
      )
      setStage('result')
    } catch (err) {
      const key =
        err.message === 'not-image'
          ? 'errNotImage'
          : err.message === 'too-large'
            ? 'errTooLarge'
            : err.message === 'network'
              ? 'errNetwork'
              : err.message === 'server'
                ? 'errServer'
                : 'errServer'
      setErrorKey(key)
      setStage('error')
    }
  }

  function handleSelectHistory(item) {
    if (!item.results) return
    setResults(item.results)
    // History items have no full photo, only a thumbnail.
    setPhotoUrl((old) => {
      if (old) URL.revokeObjectURL(old)
      return item.thumb
    })
    setPhotoFile(null)
    setCopyState('idle')
    setStage('result')
  }

  function resetToUpload() {
    setStage('idle')
    setResults(null)
    setErrorKey(null)
    setCopyState('idle')
    setPhotoFile(null)
    setPhotoUrl((old) => {
      if (old) URL.revokeObjectURL(old)
      return null
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleDownload() {
    if (!results || !photoUrl) return
    const top = results[lang].predictions[0]
    await downloadResultCard({
      photoUrl,
      disease: top.disease,
      confidence: top.confidence,
      treatment: top.treatment,
      healthy: isHealthy(top.disease),
      lang,
    })
  }

  async function handleCopy() {
    if (!results) return
    const top = results[lang].predictions[0]
    const text = buildShareText({
      disease: top.disease,
      confidence: top.confidence,
      treatment: top.treatment,
      lang,
    })
    try {
      await navigator.clipboard.writeText(text)
      setCopyState('done')
    } catch {
      setCopyState('failed')
    }
    setTimeout(() => setCopyState('idle'), 4000)
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-stone-200/70 bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <a href="#" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-leaf text-white">
              <LeafMark className="h-6 w-6" />
            </span>
            <span className="leading-none">
              <span className="block text-xl font-extrabold tracking-tight text-ink">
                KrishiNetra
              </span>
              <span className="mt-0.5 block text-xs font-bold uppercase tracking-widest text-leaf">
                {t.tagline}
              </span>
            </span>
          </a>

          <div
            className="flex rounded-full border border-stone-300 bg-white p-1"
            role="group"
            aria-label="Language / भाषा"
          >
            {[
              { code: 'en', label: 'English' },
              { code: 'hi', label: 'हिंदी' },
            ].map(({ code, label }) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`rounded-full px-3.5 py-1.5 text-sm font-bold transition ${
                  lang === code ? 'bg-leaf text-white' : 'text-ink-soft hover:text-ink'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-16 sm:px-6">
        {/* Hero + tool */}
        <section className="pt-8 sm:pt-12">
          <h1 className="max-w-2xl text-4xl font-extrabold leading-[1.1] tracking-tight text-ink sm:text-5xl">
            {t.heroTitle}
          </h1>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">
            {t.heroSub}
          </p>

          <div className="mt-8 scroll-mt-24" ref={resultRef}>
            {stage === 'result' && results ? (
              <ResultView
                photoUrl={photoUrl}
                predictions={results[lang].predictions}
                t={t}
                onDownload={handleDownload}
                onCopy={handleCopy}
                onScanAnother={resetToUpload}
                copyState={copyState}
              />
            ) : stage === 'analysing' ? (
              <div className="rounded-3xl bg-white px-6 py-12 text-center shadow-sm">
                {photoUrl && (
                  <img
                    src={photoUrl}
                    alt="Leaf being analysed"
                    className="mx-auto h-40 w-40 rounded-2xl object-cover"
                  />
                )}
                <div
                  className="mx-auto mt-6 h-10 w-10 animate-spin rounded-full border-4 border-leaf-soft border-t-leaf"
                  role="status"
                  aria-label={t.analysing}
                />
                <p className="mt-5 text-xl font-extrabold text-ink">{t.analysing}</p>
                <p className="mx-auto mt-2 max-w-md text-base leading-relaxed text-ink-soft">
                  {t.analysingSub}
                </p>
              </div>
            ) : (
              <>
                <UploadZone
                  onFile={handleFile}
                  disabled={stage === 'analysing'}
                  t={t}
                />
                {stage === 'error' && errorKey && (
                  <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-base font-semibold text-red-800">
                    {t[errorKey]}
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        <HistoryList
          items={history}
          t={t}
          onSelect={handleSelectHistory}
          onClear={() => setHistory(clearHistory())}
        />

        <HowItWorks t={t} />
      </main>

      <footer className="border-t border-stone-200/70 py-6 text-center text-sm text-ink-soft">
        {t.footer} · KrishiNetra
      </footer>
    </div>
  )
}
