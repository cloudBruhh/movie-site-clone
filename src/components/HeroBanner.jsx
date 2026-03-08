import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiPlay, FiPlus, FiInfo } from 'react-icons/fi'
import { useStreaming } from '../context/StreamingContext'

function HeroBanner() {
  const { trending, toggleWatchlist, watchlist } = useStreaming()
  const navigate = useNavigate()

  const featured = useMemo(() => trending[0] ?? null, [trending])

  if (!featured) return null

  const inWatchlist = watchlist.has(featured.id)
  const rating = typeof featured.rating === 'number' ? featured.rating.toFixed(1) : featured.rating

  return (
    <section
      className="relative -mx-4 mb-2 sm:-mx-6 lg:-mx-8"
      aria-label="Featured title"
    >
      <div className="relative h-[56vw] min-h-[300px] max-h-[85vh] w-full overflow-hidden">
        <img
          src={featured.backdrop}
          alt={featured.title}
          className="absolute inset-0 h-full w-full object-cover"
          loading="eager"
        />

        {/* Netflix-style gradient overlay */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to top, #141414 0%, transparent 30%, transparent 70%, rgba(20,20,20,0.4) 100%)',
          }}
        />

        <div className="absolute inset-x-0 bottom-0 left-0 right-0 px-4 pb-[15%] pt-20 sm:px-8 sm:pb-[12%] lg:px-12 lg:pb-[10%]">
          <div className="max-w-[36rem] space-y-3 sm:space-y-4">
            <h1 className="text-3xl font-bold tracking-tight text-white drop-shadow-lg sm:text-4xl md:text-5xl lg:text-6xl">
              {featured.title}
            </h1>

            <div className="flex flex-wrap items-center gap-3 text-sm text-white/90">
              <span className="font-semibold text-[#46d369]">{rating} Rating</span>
              {featured.year && (
                <>
                  <span className="text-white/60">·</span>
                  <span>{featured.year}</span>
                </>
              )}
              {featured.runtime && (
                <>
                  <span className="text-white/60">·</span>
                  <span>{featured.runtime}</span>
                </>
              )}
              {featured.maturity && (
                <>
                  <span className="rounded border border-white/40 px-1.5 py-0.5 text-[0.65rem]">
                    {featured.maturity}
                  </span>
                </>
              )}
            </div>

            <p className="line-clamp-2 text-sm text-white/90 sm:line-clamp-3 sm:text-base md:max-w-xl">
              {featured.description}
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1 sm:gap-3">
              <button
                type="button"
                onClick={() => navigate(`/watch/${featured.id}`)}
                className="inline-flex items-center gap-2 rounded bg-[#E50914] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#f40612] sm:px-6 sm:py-3 sm:text-base"
              >
                <FiPlay className="h-5 w-5 fill-current" />
                Trailer
              </button>

              <button
                type="button"
                onClick={() => navigate(`/title/${featured.id}`)}
                className="inline-flex items-center gap-2 rounded bg-white/20 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/30 sm:px-6 sm:py-3 sm:text-base"
              >
                <FiInfo className="h-5 w-5" />
                More Info
              </button>

              <button
                type="button"
                onClick={() => toggleWatchlist(featured.id)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-white/50 bg-black/40 text-white transition-colors hover:border-white hover:bg-white/20 sm:h-12 sm:w-12"
                aria-label={inWatchlist ? 'Remove from My List' : 'Add to My List'}
              >
                <FiPlus className={`h-5 w-5 sm:h-6 sm:w-6 ${inWatchlist ? 'rotate-45' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroBanner
