import { useEffect, useMemo, useRef, useState } from 'react'
import { FiMaximize, FiSettings, FiVolume2 } from 'react-icons/fi'
import { useStreaming } from '../context/StreamingContext'
import { getTitleDetails } from '../api/tmdb'

const speeds = [0.5, 1, 1.25, 1.5, 2]
const qualities = ['1080p', '4K']

function isYouTubeUrl(url) {
  return url?.includes('youtube') || url?.includes('youtu.be')
}

function VideoPlayer({ sourceId }) {
  const videoRef = useRef(null)
  const [speed, setSpeed] = useState(1)
  const [quality, setQuality] = useState('1080p')
  const [subtitlesOn, setSubtitlesOn] = useState(true)
  const [isPlaying, setIsPlaying] = useState(false)
  const [progressPercent, setProgressPercent] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [videoUrl, setVideoUrl] = useState(null)
  const [title, setTitle] = useState('')
  const [parentTitle, setParentTitle] = useState('')

  const { updateProgress } = useStreaming()

  useEffect(() => {
    if (!sourceId) return
    getTitleDetails(sourceId).then((details) => {
      if (!details) return
      setVideoUrl(details.trailerUrl)
      setTitle(details.type === 'series' ? details.title : details.title)
      setParentTitle(details.title)
    })
  }, [sourceId])

  const isYouTube = isYouTubeUrl(videoUrl)

  useEffect(() => {
    const video = videoRef.current
    if (!video || isYouTube) return
    video.playbackRate = speed
  }, [speed, isYouTube])

  const handleTimeUpdate = () => {
    const video = videoRef.current
    if (!video || !video.duration || isYouTube) return
    const pct = video.currentTime / video.duration
    setProgressPercent(pct * 100)
    setCurrentTime(video.currentTime)
    setDuration(video.duration)
    updateProgress(sourceId, pct)
  }

  const togglePlay = () => {
    const video = videoRef.current
    if (!video || isYouTube) return
    if (video.paused) {
      video.play()
      setIsPlaying(true)
    } else {
      video.pause()
      setIsPlaying(false)
    }
  }

  const handleScrub = (event) => {
    const value = Number(event.target.value)
    const video = videoRef.current
    if (!video || !duration || isYouTube) return
    const newTime = (value / 100) * duration
    video.currentTime = newTime
    setProgressPercent(value)
  }

  const formatTime = (seconds) => {
    if (!seconds || Number.isNaN(seconds)) return '0:00'
    const m = Math.floor(seconds / 60)
    const s = Math.floor(seconds % 60)
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  if (!videoUrl) {
    return (
      <section className="flex flex-col items-center justify-center gap-4 rounded bg-[#181818] p-12">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#E50914] border-t-transparent" />
        <p className="text-sm text-slate-400">Loading trailer...</p>
      </section>
    )
  }

  return (
    <section className="space-y-3 rounded bg-[#181818] p-2 sm:p-4">
      <div className="relative overflow-hidden rounded-2xl bg-black">
        {isYouTube ? (
          <div className="relative aspect-video">
            <iframe
              src={videoUrl}
              title={`${parentTitle} trailer`}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : (
          <video
            ref={videoRef}
            className="h-full w-full"
            controls={false}
            playsInline
            onTimeUpdate={handleTimeUpdate}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
          >
            <source src={videoUrl} type="video/mp4" />
            {subtitlesOn && (
              <track
                label="English"
                kind="subtitles"
                srcLang="en"
                src=""
              />
            )}
          </video>
        )}
      </div>

      {!isYouTube && (
        <div className="flex flex-col gap-2 rounded-2xl bg-slate-950/95 px-3 py-2 text-xs text-slate-100 ring-1 ring-slate-800/80 sm:px-4 sm:py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={togglePlay}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#E50914] text-white hover:bg-[#f40612]"
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? 'II' : '▶'}
            </button>

            <div className="flex flex-1 items-center gap-3">
              <div className="flex-1">
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="0.1"
                  value={progressPercent}
                  onChange={handleScrub}
                  className="w-full cursor-pointer accent-[#E50914]"
                  aria-label="Seek"
                />
              </div>
              <span className="hidden text-[0.7rem] text-slate-400 sm:inline">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-[0.7rem] text-slate-300">
            <div className="flex flex-wrap items-center gap-2">
              <span className="hidden truncate text-xs font-semibold text-slate-100 sm:inline">
                {parentTitle}
                {title && parentTitle !== title ? ` • ${title}` : ''}
              </span>
              <button
                type="button"
                className="inline-flex items-center gap-1 rounded-full bg-slate-900/80 px-2 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-slate-100 ring-1 ring-slate-700/80"
              >
                <FiVolume2 className="h-3 w-3" />
                Audio
              </button>
              <button
                type="button"
                onClick={() => setSubtitlesOn((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.18em] ring-1 ${
                  subtitlesOn
                    ? 'bg-slate-900/80 text-slate-100 ring-slate-700/80'
                    : 'bg-slate-950/80 text-slate-400 ring-slate-800/80'
                }`}
              >
                CC
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="rounded-full bg-slate-900/80 px-2 py-1 text-[0.65rem] font-semibold tracking-wide text-slate-100 ring-1 ring-slate-700/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]"
                aria-label="Playback speed"
              >
                {speeds.map((s) => (
                  <option key={s} value={s}>
                    {s}x
                  </option>
                ))}
              </select>

              <select
                value={quality}
                onChange={(e) => setQuality(e.target.value)}
                className="inline-flex items-center gap-1 rounded-full bg-slate-900/80 px-2 py-1 text-[0.65rem] font-semibold tracking-wide text-slate-100 ring-1 ring-slate-700/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]"
                aria-label="Quality"
              >
                {qualities.map((q) => (
                  <option key={q} value={q}>
                    {q}
                  </option>
                ))}
              </select>

              <button
                type="button"
                className="inline-flex items-center gap-1 rounded-full bg-slate-900/80 px-2 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-slate-100 ring-1 ring-slate-700/80 hover:bg-slate-800"
              >
                <FiSettings className="h-3 w-3" />
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-1 rounded-full bg-slate-900/80 px-2 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-slate-100 ring-1 ring-slate-700/80 hover:bg-slate-800"
                onClick={() => {
                  const video = videoRef.current
                  if (!video) return
                  if (document.fullscreenElement) {
                    document.exitFullscreen()
                  } else {
                    video.requestFullscreen?.()
                  }
                }}
              >
                <FiMaximize className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default VideoPlayer
