import { createContext, useContext, useCallback, useEffect, useMemo, useState } from 'react'
import {
  getTrending,
  getPopularMovies,
  getPopularTV,
  getTopRatedTV,
  getNowPlaying,
  searchMulti,
  getTitleDetails,
} from '../api/tmdb'

const StreamingContext = createContext(null)

function dedupeById(items) {
  const seen = new Set()
  return items.filter((item) => {
    if (seen.has(item.id)) return false
    seen.add(item.id)
    return true
  })
}

export function StreamingProvider({ children }) {
  const [watchlist, setWatchlist] = useState(() => new Set())
  const [progress, setProgress] = useState(() => ({}))
  const [trending, setTrending] = useState([])
  const [popularMovies, setPopularMovies] = useState([])
  const [topSeries, setTopSeries] = useState([])
  const [recentlyAdded, setRecentlyAdded] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchResults, setSearchResults] = useState([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [detailsCache, setDetailsCache] = useState({})

  const titles = useMemo(() => {
    const all = dedupeById([
      ...trending,
      ...popularMovies,
      ...topSeries,
      ...recentlyAdded,
    ])
    return all
  }, [trending, popularMovies, topSeries, recentlyAdded])

  useEffect(() => {
    let cancelled = false
    setError(null)
    setLoading(true)
    Promise.all([
      getTrending(),
      getPopularMovies(),
      getPopularTV(),
      getTopRatedTV(),
      getNowPlaying(),
    ])
      .then(([tr, pm, ts, trtv, rn]) => {
        if (cancelled) return
        setTrending(tr)
        setPopularMovies(pm)
        setTopSeries(dedupeById([...ts, ...trtv]))
        setRecentlyAdded(rn)
      })
      .catch((err) => {
        if (cancelled) return
        setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [])

  const search = useCallback(async (query) => {
    if (!query?.trim()) {
      setSearchResults([])
      return
    }
    setSearchLoading(true)
    try {
      const results = await searchMulti(query)
      setSearchResults(results)
    } catch (err) {
      setSearchResults([])
    } finally {
      setSearchLoading(false)
    }
  }, [])

  const fetchDetails = useCallback(async (id) => {
    try {
      const details = await getTitleDetails(id)
      setDetailsCache((prev) => ({ ...prev, [id]: details }))
      return details
    } catch {
      return null
    }
  }, [])

  const getTitleById = useCallback(
    (id) => {
      if (detailsCache[id]) return detailsCache[id]
      return titles.find((t) => t.id === id) ?? null
    },
    [titles, detailsCache],
  )

  const value = useMemo(() => {
    const addToWatchlist = (id) => {
      setWatchlist((prev) => new Set([...prev, id]))
    }

    const removeFromWatchlist = (id) => {
      setWatchlist((prev) => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
    }

    const toggleWatchlist = (id) => {
      setWatchlist((prev) => {
        const next = new Set(prev)
        if (next.has(id)) next.delete(id)
        else next.add(id)
        return next
      })
    }

    const updateProgress = (id, value) => {
      setProgress((prev) => ({ ...prev, [id]: value }))
    }

    const clearProgress = (id) => {
      setProgress((prev) => {
        const { [id]: _, ...rest } = prev
        return rest
      })
    }

    const continueWatching = titles.filter((item) => {
      const p = progress[item.id]
      return typeof p === 'number' && p > 0.03 && p < 0.9
    })

    return {
      titles,
      trending,
      popularMovies,
      topSeries,
      recentlyAdded,
      loading,
      error,
      searchResults,
      searchLoading,
      search,
      fetchDetails,
      getTitleById,
      watchlist,
      progress,
      addToWatchlist,
      removeFromWatchlist,
      toggleWatchlist,
      updateProgress,
      clearProgress,
      continueWatching,
    }
  }, [
    titles,
    trending,
    popularMovies,
    topSeries,
    recentlyAdded,
    loading,
    error,
    searchResults,
    searchLoading,
    search,
    fetchDetails,
    getTitleById,
    watchlist,
    progress,
  ])

  return <StreamingContext.Provider value={value}>{children}</StreamingContext.Provider>
}

export function useStreaming() {
  const ctx = useContext(StreamingContext)
  if (!ctx) throw new Error('useStreaming must be used within StreamingProvider')
  return ctx
}
