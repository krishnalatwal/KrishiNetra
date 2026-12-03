import { CLASSES } from '../lib/i18n'

const STEPS = [
  { n: '1', icon: '📸', key: 'step1' },
  { n: '2', icon: '🤖', key: 'step2' },
  { n: '3', icon: '💊', key: 'step3' },
]

export default function HowItWorks({ t }) {
  return (
    <section className="mt-14">
      <h2 className="text-center text-2xl font-extrabold tracking-tight text-ink">
        {t.howTitle}
      </h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {STEPS.map((step) => (
          <div
            key={step.n}
            className="rounded-3xl bg-white p-6 text-center shadow-sm"
          >
            <div className="text-4xl" aria-hidden="true">
              {step.icon}
            </div>
            <p className="mt-3 text-lg font-extrabold text-ink">
              {t[`${step.key}Title`]}
            </p>
            <p className="mt-1.5 text-base leading-relaxed text-ink-soft">
              {t[`${step.key}Text`]}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-10 rounded-3xl bg-leaf p-6 text-white sm:p-8">
        <h3 className="text-xl font-extrabold">{t.cropsTitle}</h3>
        <p className="mt-1 text-base text-green-100">{t.cropsSub}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {CLASSES.map((c) => (
            <span
              key={c}
              className="rounded-full bg-white/15 px-3.5 py-1.5 text-sm font-semibold"
            >
              {c}
            </span>
          ))}
        </div>
        <p className="mt-5 text-sm leading-relaxed text-green-100">
          {t.accuracyNote}
        </p>
      </div>

      <p className="mt-8 text-center text-sm leading-relaxed text-ink-soft">
        {t.disclaimer}
      </p>
    </section>
  )
}
