'use client'

import { useEffect, useRef, useState, type ChangeEvent } from 'react'

const TEXT_LIMITS: [string, number][] = [
  ['twitter', 280], ['threads', 500], ['instagram', 2200], ['linkedin', 3000], ['tiktok', 2200],
  ['youtube', 5000], ['facebook', 63206], ['pinterest', 500], ['snapchat', 250], ['bluesky', 300],
  ['mastodon', 500], ['telegram', 4096], ['discord', 2000], ['reddit', 40000], ['tumblr', 10000],
  ['wordpress', 50000], ['twitch', 500],
]

const TITLE_LIMITS: Record<string, number> = { youtube: 100, reddit: 300, twitch: 140 }

const CROP_SIZES = [
  { label: 'Instagram square', w: 1080, h: 1080 },
  { label: 'Instagram portrait', w: 1080, h: 1350 },
  { label: 'TikTok, Reels and Stories', w: 1080, h: 1920 },
  { label: 'YouTube thumbnail', w: 1280, h: 720 },
  { label: 'X (Twitter) post', w: 1600, h: 900 },
  { label: 'Facebook post', w: 1200, h: 630 },
  { label: 'LinkedIn post', w: 1200, h: 627 },
  { label: 'Pinterest pin', w: 1000, h: 1500 },
]

const NAMES: Record<string, string> = {
  twitter: 'X (Twitter)', linkedin: 'LinkedIn', tiktok: 'TikTok', youtube: 'YouTube', wordpress: 'WordPress',
}
const nameOf = (id: string) => NAMES[id] ?? id.charAt(0).toUpperCase() + id.slice(1)

const THEMES = {
  light: {
    heading: 'text-[#1c1b2e]',
    card: 'bg-white border-[#e4e4ef] text-[#1c1b2e]',
    field: 'bg-white border-[#c9c9d8] text-[#1c1b2e] placeholder-[#6b6b7b]',
    muted: 'text-[#3f3f50]',
    over: 'text-red-700',
  },
  dark: {
    heading: 'text-white',
    card: 'bg-gray-800 border-gray-700 text-gray-100',
    field: 'bg-gray-900 border-gray-600 text-white placeholder-gray-400',
    muted: 'text-gray-300',
    over: 'text-red-300',
  },
}
type Theme = (typeof THEMES)['light']

const field = (t: Theme) => `mt-1 w-full rounded-lg border px-3 py-2 text-sm ${t.field}`
const card = (t: Theme) => `min-w-0 rounded-xl border p-5 space-y-3 ${t.card}`

function PlatformSelect({ t, value, onChange }: { t: Theme; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block text-sm font-medium">
      Platform
      <select className={field(t)} value={value} onChange={(e) => onChange(e.target.value)}>
        {TEXT_LIMITS.map(([id]) => (
          <option key={id} value={id}>{nameOf(id)}</option>
        ))}
      </select>
    </label>
  )
}

function CharacterCounter({ t }: { t: Theme }) {
  const [text, setText] = useState('')
  const [platform, setPlatform] = useState('twitter')
  const limit = Object.fromEntries(TEXT_LIMITS)[platform]
  const over = text.length - limit

  return (
    <div className={card(t)}>
      <h3 className="font-semibold">Standalone character counter</h3>
      <label className="block text-sm font-medium">
        Your text
        <textarea className={field(t)} rows={5} value={text} onChange={(e) => setText(e.target.value)} placeholder="Type or paste your text" />
      </label>
      <PlatformSelect t={t} value={platform} onChange={setPlatform} />
      <p aria-live="polite" className={`text-sm font-semibold ${over > 0 ? t.over : ''}`}>
        {text.length} / {limit}
        {over > 0 ? `. Over the limit by ${over}.` : '. Within the limit.'}
      </p>
    </div>
  )
}

function CropTool({ t }: { t: Theme }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [sizeIndex, setSizeIndex] = useState(0)
  const [x, setX] = useState(50)
  const [y, setY] = useState(50)
  const [error, setError] = useState('')
  const size = CROP_SIZES[sizeIndex]

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx || !image) return
    canvas.width = size.w
    canvas.height = size.h
    const scale = Math.max(size.w / image.naturalWidth, size.h / image.naturalHeight)
    const sw = size.w / scale
    const sh = size.h / scale
    ctx.drawImage(image, ((image.naturalWidth - sw) * x) / 100, ((image.naturalHeight - sh) * y) / 100, sw, sh, 0, 0, size.w, size.h)
  }, [image, size, x, y])

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        setError('')
        setX(50)
        setY(50)
        setImage(img)
      }
      img.onerror = () => {
        setImage(null)
        setError('This file could not be opened as a photo.')
      }
      img.src = String(reader.result || '')
    }
    reader.onerror = () => {
      setImage(null)
      setError('This file could not be opened as a photo.')
    }
    reader.readAsDataURL(file)
  }

  const download = () => {
    canvasRef.current?.toBlob((blob) => {
      if (!blob) return
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `crop-${size.w}x${size.h}.png`
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    }, 'image/png')
  }

  return (
    <div className={card(t)}>
      <h3 className="font-semibold">Standalone crop tool</h3>
      <label className="block text-sm font-medium">
        Upload a photo
        <input type="file" accept="image/*" className={field(t)} onChange={onFile} />
      </label>
      <label className="block text-sm font-medium">
        Crop size
        <select className={field(t)} value={sizeIndex} onChange={(e) => setSizeIndex(Number(e.target.value))}>
          {CROP_SIZES.map((s, i) => (
            <option key={s.label} value={i}>{s.label} ({s.w} × {s.h})</option>
          ))}
        </select>
      </label>
      {error && <p role="alert" className={`text-sm ${t.over}`}>{error}</p>}
      <canvas ref={canvasRef} aria-label="Crop preview" className={image ? 'mx-auto max-h-64 max-w-full rounded-lg' : 'hidden'} />
      {image && (
        <>
          <label className="block text-sm">
            Move left or right
            <input type="range" min={0} max={100} value={x} onChange={(e) => setX(Number(e.target.value))} className="w-full" />
          </label>
          <label className="block text-sm">
            Move up or down
            <input type="range" min={0} max={100} value={y} onChange={(e) => setY(Number(e.target.value))} className="w-full" />
          </label>
          <button type="button" onClick={download} className="w-full rounded-lg bg-[#3730a3] px-4 py-2 text-sm font-semibold text-white hover:bg-[#312e81]">
            Download cropped image
          </button>
        </>
      )}
      <p className={`text-xs ${t.muted}`}>Your photo stays in your browser.</p>
    </div>
  )
}

function TitleChecker({ t }: { t: Theme }) {
  const [title, setTitle] = useState('')
  const [platform, setPlatform] = useState('youtube')
  const limit: number | undefined = TITLE_LIMITS[platform]
  const over = limit ? title.length - limit : 0

  return (
    <div className={card(t)}>
      <h3 className="font-semibold">Standalone title checker</h3>
      <label className="block text-sm font-medium">
        Your title
        <input type="text" className={field(t)} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Type your title" />
      </label>
      <PlatformSelect t={t} value={platform} onChange={setPlatform} />
      <p aria-live="polite" className={`text-sm font-semibold ${over > 0 ? t.over : ''}`}>
        {!limit
          ? `${nameOf(platform)} has no title limit in CreatorFlow.`
          : `${title.length} / ${limit}. ${over > 0 ? `Your title will get cut off by ${over}.` : 'Your title will not get cut off.'}`}
      </p>
    </div>
  )
}

export default function UtilityTools({ theme }: { theme: 'light' | 'dark' }) {
  const t = THEMES[theme]
  return (
    <section id="utility-tools" className="scroll-mt-24">
      <h2 className={`mb-6 text-2xl font-bold text-center ${t.heading}`}>Interactive utility tools</h2>
      <div className="grid grid-cols-1 items-start gap-4 text-left xl:grid-cols-3">
        <CharacterCounter t={t} />
        <CropTool t={t} />
        <TitleChecker t={t} />
      </div>
    </section>
  )
}
