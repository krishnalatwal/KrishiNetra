const KEY = 'krishinetra-recent-scans'
const MAX_ITEMS = 8

export function loadHistory() {
  try {
    const raw = localStorage.getItem(KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveHistory(items) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items.slice(0, MAX_ITEMS)))
  } catch {
    // Storage full (thumbnails are big) — keep the newest without thumbnails.
    try {
      const slim = items
        .slice(0, MAX_ITEMS)
        .map(({ thumb, ...rest }) => rest)
      localStorage.setItem(KEY, JSON.stringify(slim))
    } catch {
      // Give up quietly; history is a nicety, not the product.
    }
  }
}

export function addToHistory(entry) {
  const items = [entry, ...loadHistory()].filter(
    (item, index, self) => index === self.findIndex((x) => x.id === item.id),
  )
  saveHistory(items)
  return items
}

export function clearHistory() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // ignore
  }
  return []
}

/** Downscale a photo to a small JPEG data URL for history thumbnails. */
export function makeThumbnail(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const size = 192
      const canvas = document.createElement('canvas')
      const scale = Math.min(1, size / Math.max(img.width, img.height))
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', 0.72))
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      resolve(null)
    }
    img.src = url
  })
}
