import { memo } from 'react'
import { Link } from 'react-router-dom'
import { FiPlay, FiPlus, FiInfo } from 'react-icons/fi'
import { useStreaming } from '../context/StreamingContext'

function TitleCardBase({ item, priority = false }) {
  const { watchlist, toggleWatchlist } = useStreaming()
  const inWatchlist = watchlist.has(item.id)

  return (
    <article className="group relative shrink-0 cursor-pointer">
      <div className="relative aspect-video w-[240px] overflow-hidden rounded-sm transition-transform duration-300 group-hover:z-10 group-hover:scale-110 sm:w-[280px] md:w-[300px]">
        <img
          src={item.backdrop || item.poster}
          alt={item.title}
          loading={priority ? 'eager' : 'lazy'}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        {/* Hover overlay - Netflix style */}
        <div className="absolute inset-0 flex flex-col justify-end p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <div className="flex items-center gap-2">
            <Link
              to={`/watch/${item.id}`}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-black transition-transform hover:scale-110"
            >
              <FiPlay className="h-4 w-4 fill-current pl-0.5" />
            </Link>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault()
                toggleWatchlist(item.id)
              }}
              className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white/60 bg-transparent text-white transition-colors hover:border-white hover:bg-white/20"
              aria-label={inWatchlist ? 'Remove from My List' : 'Add to My List'}
            >
              <FiPlus className={`h-4 w-4 ${inWatchlist ? 'rotate-45' : ''}`} />
            </button>
            <Link
              to={`/title/${item.id}`}
              className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white/60 bg-transparent text-white transition-colors hover:border-white hover:bg-white/20"
            >
              <FiInfo className="h-4 w-4" />
            </Link>
          </div>
          <p className="mt-2 line-clamp-2 text-xs font-semibold text-white">{item.title}</p>
          {item.genres?.length > 0 && (
            <p className="mt-0.5 line-clamp-1 text-[0.65rem] text-white/70">
              {item.genres.slice(0, 2).join(' · ')}
            </p>
          )}
        </div>
      </div>
    </article>
  )
}

const TitleCard = memo(TitleCardBase)

export default TitleCard
