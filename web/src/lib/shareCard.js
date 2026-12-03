/**
 * Draws a shareable result card (1080x1350, WhatsApp-friendly portrait)
 * on a canvas and downloads it as a PNG. No dependencies.
 */

const W = 1080
const H = 1350
const GREEN = '#166534'
const GREEN_BRIGHT = '#16a34a'
const INK = '#1c1917'
const INK_SOFT = '#78716c'
const CREAM = '#faf7f0'
const WHITE = '#ffffff'

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, r)
  } else {
    ctx.rect(x, y, w, h)
  }
  ctx.fill()
}

function wrapText(ctx, text, maxWidth) {
  const words = String(text).split(/\s+/)
  const lines = []
  let line = ''
  for (const word of words) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  return lines
}

function drawCover(ctx, img, x, y, w, h) {
  const scale = Math.max(w / img.width, h / img.height)
  const dw = img.width * scale
  const dh = img.height * scale
  const dx = x + (w - dw) / 2
  const dy = y + (h - dh) / 2
  ctx.drawImage(img, dx, dy, dw, dh)
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = url
  })
}

export async function downloadResultCard({
  photoUrl,
  disease,
  confidence,
  treatment,
  healthy,
  lang,
}) {
  await document.fonts.ready
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')

  // Background
  ctx.fillStyle = CREAM
  ctx.fillRect(0, 0, W, H)

  // Photo, top (cover crop)
  const photoH = 660
  try {
    const img = await loadImage(photoUrl)
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, 0, W, photoH)
    ctx.clip()
    drawCover(ctx, img, 0, 0, W, photoH)
    ctx.restore()
  } catch {
    ctx.fillStyle = GREEN
    ctx.fillRect(0, 0, W, photoH)
  }

  // Healthy / disease badge over the photo
  const badge = healthy
    ? lang === 'hi'
      ? 'स्वस्थ पत्ती'
      : 'Healthy leaf'
    : lang === 'hi'
      ? 'बीमारी मिली'
      : 'Disease found'
  ctx.font = '700 34px "Plus Jakarta Sans", sans-serif'
  const badgeW = ctx.measureText(badge).width + 56
  ctx.fillStyle = healthy ? GREEN_BRIGHT : '#b45309'
  roundRect(ctx, 48, photoH - 92, badgeW, 64, 32)
  ctx.fillStyle = WHITE
  ctx.textBaseline = 'middle'
  ctx.fillText(badge, 48 + 28, photoH - 92 + 34)

  let y = photoH + 56

  // Brand label
  ctx.fillStyle = GREEN
  ctx.font = '800 32px "Plus Jakarta Sans", sans-serif'
  ctx.textBaseline = 'alphabetic'
  ctx.fillText('KRISHINETRA  ·  LEAF DOCTOR', 48, y)
  y += 30

  // Disease name (up to 2 lines)
  ctx.fillStyle = INK
  ctx.font = '800 72px "Plus Jakarta Sans", sans-serif'
  const nameLines = wrapText(ctx, disease, W - 96).slice(0, 2)
  for (const line of nameLines) {
    y += 84
    ctx.fillText(line, 48, y)
  }

  // Confidence bar
  y += 48
  ctx.fillStyle = INK_SOFT
  ctx.font = '600 30px "Plus Jakarta Sans", sans-serif'
  ctx.fillText(
    `${lang === 'hi' ? 'विश्वास' : 'Confidence'}  ·  ${Math.round(confidence)}%`,
    48,
    y,
  )
  y += 24
  ctx.fillStyle = '#e7e5e4'
  roundRect(ctx, 48, y, W - 96, 26, 13)
  ctx.fillStyle = healthy ? GREEN_BRIGHT : GREEN
  roundRect(ctx, 48, y, Math.max(26, ((W - 96) * confidence) / 100), 26, 13)

  // Treatment
  y += 84
  ctx.fillStyle = GREEN
  ctx.font = '800 32px "Plus Jakarta Sans", sans-serif'
  ctx.fillText(lang === 'hi' ? 'क्या करें' : 'What to do', 48, y)
  y += 18
  ctx.fillStyle = INK
  ctx.font = '400 36px "Plus Jakarta Sans", sans-serif'
  const treatLines = wrapText(ctx, treatment, W - 96).slice(0, 4)
  for (const line of treatLines) {
    y += 50
    ctx.fillText(line, 48, y)
  }

  // Footer
  ctx.fillStyle = INK_SOFT
  ctx.font = '500 28px "Plus Jakarta Sans", sans-serif'
  const dateStr = new Date().toLocaleDateString(
    lang === 'hi' ? 'hi-IN' : 'en-IN',
    { day: 'numeric', month: 'long', year: 'numeric' },
  )
  ctx.fillText(dateStr, 48, H - 56)
  const foot = 'Free crop health check'
  const footW = ctx.measureText(foot).width
  ctx.fillText(foot, W - 48 - footW, H - 56)

  // Download
  canvas.toBlob((blob) => {
    if (!blob) return
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `krishinetra-${disease
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')}.png`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 5000)
  }, 'image/png')
}

/** Plain-text summary for WhatsApp sharing. */
export function buildShareText({ disease, confidence, treatment, lang }) {
  const lines =
    lang === 'hi'
      ? [
          '🌿 KrishiNetra — पत्ती डॉक्टर',
          `निदान: ${disease} (${Math.round(confidence)}% विश्वास)`,
          `उपाय: ${treatment}`,
          'मुफ़्त जाँच: KrishiNetra',
        ]
      : [
          '🌿 KrishiNetra — Leaf Doctor',
          `Diagnosis: ${disease} (${Math.round(confidence)}% confidence)`,
          `Treatment: ${treatment}`,
          'Free check: KrishiNetra',
        ]
  return lines.join('\n')
}
