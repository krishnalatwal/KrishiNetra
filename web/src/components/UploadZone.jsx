import { useRef, useState } from 'react'
import { MAX_FILE_BYTES } from '../lib/api'

function LeafIcon({ className }) {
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

export default function UploadZone({ onFile, disabled, t }) {
  const [dragging, setDragging] = useState(false)
  const cameraRef = useRef(null)
  const galleryRef = useRef(null)

  const handleFiles = (files) => {
    if (!files || files.length === 0 || disabled) return
    onFile(files[0])
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        if (!disabled) setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragging(false)
        handleFiles(e.dataTransfer.files)
      }}
      className={`rounded-3xl border-2 border-dashed bg-white px-6 py-10 text-center shadow-sm transition sm:px-10 ${
        dragging
          ? 'border-leaf-bright bg-leaf-soft'
          : 'border-stone-300'
      }`}
    >
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-leaf-soft text-leaf">
        <LeafIcon className="h-10 w-10" />
      </div>
      <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-ink">
        {dragging ? t.dropHere : t.uploadTitle}
      </h2>
      <p className="mx-auto mt-2 max-w-md text-base leading-relaxed text-ink-soft">
        {t.uploadHint}
      </p>

      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <button
          type="button"
          disabled={disabled}
          onClick={() => cameraRef.current?.click()}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-leaf px-7 py-3.5 text-lg font-bold text-white shadow-sm transition hover:bg-green-900 disabled:opacity-50"
        >
          <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
            <path
              d="M4 8h3l2-2.5h6L17 8h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <circle cx="12" cy="13.5" r="3.5" stroke="currentColor" strokeWidth="1.8" />
          </svg>
          {t.takePhoto}
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => galleryRef.current?.click()}
          className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-leaf px-7 py-3.5 text-lg font-bold text-leaf transition hover:bg-leaf-soft disabled:opacity-50"
        >
          <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
            <rect x="3" y="4" width="18" height="16" rx="3" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="9" cy="10" r="1.8" fill="currentColor" />
            <path d="m4 18 5-5 3 3 4-4 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {t.chooseFile}
        </button>
      </div>

      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files)
          e.target.value = ''
        }}
      />
      <input
        ref={galleryRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files)
          e.target.value = ''
        }}
      />
      <p className="mt-4 text-sm text-ink-soft">JPG or PNG · max 10 MB</p>
    </div>
  )
}
