const API_BASE =
  import.meta.env.VITE_API_URL ?? 'https://krishinetra-api.onrender.com'

export const MAX_FILE_BYTES = 10 * 1024 * 1024

/** Wake the free-tier server so the first scan is faster. Fire and forget. */
export function wakeUp() {
  fetch(`${API_BASE}/`, { method: 'GET' }).catch(() => {})
}

/**
 * Ask the API to diagnose a leaf photo.
 * Returns { predictions: [{ disease, confidence, treatment }] }.
 * Throws an Error with a friendly message on failure.
 */
export async function predict(file, lang = 'en') {
  const form = new FormData()
  form.append('file', file)
  let res
  try {
    res = await fetch(`${API_BASE}/predict?lang=${lang}`, {
      method: 'POST',
      body: form,
    })
  } catch {
    throw new Error('network')
  }
  let data = null
  try {
    data = await res.json()
  } catch {
    data = null
  }
  if (!res.ok) {
    if (res.status === 400) throw new Error('not-image')
    if (res.status === 413) throw new Error('too-large')
    throw new Error('server')
  }
  if (!data || !Array.isArray(data.predictions) || data.predictions.length === 0) {
    throw new Error('server')
  }
  return data
}
