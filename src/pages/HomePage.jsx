import HeroBanner from '../components/HeroBanner'
import Row from '../components/Row'
import { useStreaming } from '../context/StreamingContext'

function HomePage() {
  const {
    titles,
    trending,
    popularMovies,
    topSeries,
    recentlyAdded,
    loading,
    error,
    watchlist,
    continueWatching,
  } = useStreaming()

  const recommended = [...trending, ...popularMovies].slice(0, 12)
  const watchlistItems = titles.filter((t) => watchlist.has(t.id))

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-24">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#E50914] border-t-transparent" />
        <p className="text-sm text-slate-400">Loading from TMDB...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl rounded bg-[#181818] p-8 text-center">
        <p className="text-sm font-medium text-white">{error}</p>
        <p className="mt-2 text-xs text-white/60">
          Check your VITE_TMDB_API_KEY in .env
        </p>
      </div>
    )
  }

  return (
    <div className="pb-8">
      <HeroBanner />

      {continueWatching.length > 0 && (
        <Row title="Continue Watching" items={continueWatching} priorityFirst />
      )}

      {watchlistItems.length > 0 && (
        <Row title="My List" items={watchlistItems} />
      )}

      <Row title="Trending Now" items={trending} priorityFirst />
      <Row title="Popular Movies" items={popularMovies} />
      <Row title="Top TV Series" items={topSeries} />
      <Row title="Recently Added" items={recentlyAdded} />
      <Row title="Recommended For You" items={recommended} />
    </div>
  )
}

export default HomePage
