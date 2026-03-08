import { useEffect, useMemo, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { FiPlay, FiPlus, FiArrowLeft } from 'react-icons/fi'
import { useStreaming } from '../context/StreamingContext'
import Row from '../components/Row'

function DetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { titles, toggleWatchlist, watchlist, fetchDetails } = useStreaming()
  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    setError(null)
    fetchDetails(id)
      .then((details) => setItem(details))
      .catch(() => setError('Failed to load details'))
      .finally(() => setLoading(false))
  }, [id, fetchDetails])

  const inWatchlist = item ? watchlist.has(item.id) : false

  const related = useMemo(() => {
    if (!item) return []
    return titles
      .filter(
        (t) =>
          t.id !== item.id &&
          t.genres?.some((g) => item.genres?.includes(g)),
      )
      .slice(0, 12)
  }, [item, titles])

  if (loading && !item) {
    return (
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-4 py-24">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#E50914] border-t-transparent" />
        <p className="text-sm text-slate-400">Loading...</p>
      </div>
    )
  }

  if (error || !item) {
    return (
      <div className="mx-auto flex max-w-7xl flex-col gap-4 pt-10 text-slate-200">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 self-start rounded bg-white/20 px-3 py-1.5 text-sm font-medium text-white hover:bg-white/30"
        >
          <FiArrowLeft className="h-3 w-3" />
          Back
        </button>
        <p className="text-sm text-slate-300">
          {error || "We couldn't find that title."}
        </p>
      </div>
    )
  }

  const seasons = item.seasons ?? []
  const rating = typeof item.rating === 'number' ? item.rating.toFixed(1) : item.rating

  return (
    <div className="pb-12">
      <section className="relative -mx-4 mb-6 sm:-mx-6 lg:-mx-8">
        <div className="relative h-[40vw] min-h-[280px] max-h-[500px] w-full overflow-hidden">
          <img
            src={item.backdrop}
            alt={item.title}
            className="h-full w-full object-cover"
            loading="lazy"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to top, #141414 0%, transparent 50%, transparent 70%, rgba(20,20,20,0.6) 100%)',
            }}
          />

          <div className="absolute inset-x-0 bottom-0 left-0 right-0 px-4 pb-8 pt-16 sm:px-8 lg:px-12">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="mb-4 inline-flex items-center gap-2 rounded bg-white/20 px-3 py-1.5 text-sm font-medium text-white hover:bg-white/30"
            >
              <FiArrowLeft className="h-4 w-4" />
              Back
            </button>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
              <div className="space-y-2 sm:max-w-2xl sm:space-y-3">
                <h1 className="text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
                  {item.title}
                </h1>

                <div className="flex flex-wrap items-center gap-3 text-sm text-white/90">
                  <span className="font-semibold text-[#46d369]">{rating} Rating</span>
                  {item.year && <span className="text-white/60">·</span>}
                  {item.year && <span>{item.year}</span>}
                  {item.runtime && (
                    <>
                      <span className="text-white/60">·</span>
                      <span>{item.runtime}</span>
                    </>
                  )}
                  {item.maturity && (
                    <>
                      <span className="rounded border border-white/40 px-1.5 py-0.5 text-xs">
                        {item.maturity}
                      </span>
                    </>
                  )}
                  {item.genres?.length ? (
                    <>
                      <span className="text-white/60">·</span>
                      <span>{item.genres.slice(0, 3).join(', ')}</span>
                    </>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={() => navigate(`/watch/${item.id}`)}
                  className="inline-flex items-center gap-2 rounded bg-[#E50914] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#f40612]"
                >
                  <FiPlay className="h-5 w-5 fill-current" />
                  Trailer
                </button>
                <button
                  type="button"
                  onClick={() => toggleWatchlist(item.id)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-white/50 bg-black/40 text-white hover:border-white hover:bg-white/20"
                >
                  <FiPlus className={`h-5 w-5 ${inWatchlist ? 'rotate-45' : ''}`} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mb-8 grid gap-8 px-4 sm:px-8 lg:grid-cols-[minmax(0,2fr),minmax(0,1.3fr)] lg:px-12">
        <div className="space-y-4 text-white/90">
          <div>
            <h2 className="mb-2 text-lg font-semibold text-white">Synopsis</h2>
            <p className="text-sm leading-relaxed">{item.description}</p>
          </div>

          {item.cast?.length ? (
            <div>
              <h3 className="mb-1 text-sm font-semibold text-white">Cast</h3>
              <p className="text-sm text-white/80">{item.cast.join(', ')}</p>
            </div>
          ) : null}
        </div>

        <div className="space-y-4">
          {item.trailerUrl && (
            <div>
              <h2 className="mb-2 text-lg font-semibold text-white">
                Trailer
              </h2>
              <div className="relative aspect-video overflow-hidden rounded bg-black">
                {item.trailerUrl.includes('youtube') || item.trailerUrl.includes('youtu.be') ? (
                  <iframe
                    src={item.trailerUrl}
                    title={`${item.title} trailer`}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video className="h-full w-full object-cover" controls playsInline>
                    <source src={item.trailerUrl} type="video/mp4" />
                  </video>
                )}
              </div>
            </div>
          )}

          {seasons.length > 0 && seasons.some((s) => s.episodes?.length) && (
            <div>
              <h2 className="mb-2 text-lg font-semibold text-white">
                Episodes
              </h2>
              <div className="space-y-3">
                {seasons.map((season) => (
                  <div key={season.seasonNumber} className="space-y-2">
                    <p className="text-[0.7rem] font-medium text-slate-300">
                      Season {season.seasonNumber}
                    </p>
                    <ul className="space-y-1">
                      {season.episodes?.map((ep) => (
                        <li
                          key={ep.id}
                          className="flex items-center justify-between gap-3 rounded bg-white/5 px-3 py-2 text-sm text-white hover:bg-white/10"
                        >
                          <div>
                            <p className="font-medium">
                              {ep.number}. {ep.title}
                            </p>
                            <p className="text-xs text-white/60">
                              {ep.duration}
                            </p>
                          </div>
                          <Link
                            to={`/watch/${ep.id}`}
                            className="rounded bg-[#E50914] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#f40612]"
                          >
                            Trailer
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {related.length > 0 && <Row title="More Like This" items={related} />}
    </div>
  )
}

export default DetailsPage
