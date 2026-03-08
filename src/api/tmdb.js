const API_BASE = 'https://api.themoviedb.org/3'
const IMAGE_BASE = 'https://image.tmdb.org/t/p'

function getApiKey() {
  const key = import.meta.env.VITE_TMDB_API_KEY
  if (!key) throw new Error('Missing VITE_TMDB_API_KEY in .env')
  return key
}

async function fetchTmdb(path) {
  const key = getApiKey()
  const url = `${API_BASE}${path}${path.includes('?') ? '&' : '?'}api_key=${key}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`TMDB API error: ${res.status}`)
  return res.json()
}

export function imageUrl(path, size = 'w500') {
  if (!path) return null
  return `${IMAGE_BASE}/${size}${path}`
}

export function backdropUrl(path) {
  return imageUrl(path, 'w1280')
}

export function posterUrl(path) {
  return imageUrl(path, 'w500')
}

function normalizeMovie(item) {
  const year = item.release_date ? new Date(item.release_date).getFullYear() : null
  return {
    id: `movie-${item.id}`,
    type: 'movie',
    title: item.title,
    year,
    rating: item.vote_average ?? 0,
    maturity: null,
    runtime: null,
    genres: [],
    genreIds: item.genre_ids ?? [],
    backdrop: backdropUrl(item.backdrop_path) ?? posterUrl(item.poster_path),
    poster: posterUrl(item.poster_path) ?? backdropUrl(item.backdrop_path),
    description: item.overview ?? '',
    cast: [],
    tags: [],
    categories: [],
    trailerUrl: null,
    tmdbId: item.id,
  }
}

function normalizeTV(item) {
  const year = item.first_air_date ? new Date(item.first_air_date).getFullYear() : null
  return {
    id: `tv-${item.id}`,
    type: 'series',
    title: item.name,
    year,
    rating: item.vote_average ?? 0,
    maturity: null,
    runtime: null,
    genres: [],
    genreIds: item.genre_ids ?? [],
    backdrop: backdropUrl(item.backdrop_path) ?? posterUrl(item.poster_path),
    poster: posterUrl(item.poster_path) ?? backdropUrl(item.backdrop_path),
    description: item.overview ?? '',
    cast: [],
    tags: [],
    categories: [],
    trailerUrl: null,
    tmdbId: item.id,
  }
}

let genreCache = null

async function getGenres() {
  if (genreCache) return genreCache
  const [movieRes, tvRes] = await Promise.all([
    fetchTmdb('/genre/movie/list'),
    fetchTmdb('/genre/tv/list'),
  ])
  genreCache = {
    movie: Object.fromEntries(movieRes.genres.map((g) => [g.id, g.name])),
    tv: Object.fromEntries(tvRes.genres.map((g) => [g.id, g.name])),
  }
  return genreCache
}

function applyGenres(item, genreMap) {
  if (!genreMap || !item.genreIds?.length) return item
  return {
    ...item,
    genres: item.genreIds.map((id) => genreMap[id]).filter(Boolean),
  }
}

export async function getTrending() {
  const [movieRes, tvRes] = await Promise.all([
    fetchTmdb('/trending/movie/day'),
    fetchTmdb('/trending/tv/day'),
  ])
  const genres = await getGenres()
  const movies = (movieRes.results ?? []).slice(0, 10).map((m) =>
    applyGenres(
      { ...normalizeMovie(m), categories: ['trending'] },
      genres.movie,
    ),
  )
  const tv = (tvRes.results ?? []).slice(0, 10).map((t) =>
    applyGenres(
      { ...normalizeTV(t), categories: ['trending'] },
      genres.tv,
    ),
  )
  return [...movies, ...tv]
}

export async function getPopularMovies() {
  const res = await fetchTmdb('/movie/popular?page=1')
  const genres = await getGenres()
  return (res.results ?? []).map((m) =>
    applyGenres({ ...normalizeMovie(m), categories: ['popular'] }, genres.movie),
  )
}

export async function getPopularTV() {
  const res = await fetchTmdb('/tv/popular?page=1')
  const genres = await getGenres()
  return (res.results ?? []).map((t) =>
    applyGenres(
      { ...normalizeTV(t), categories: ['top-series'] },
      genres.tv,
    ),
  )
}

export async function getTopRatedTV() {
  const res = await fetchTmdb('/tv/top_rated?page=1')
  const genres = await getGenres()
  return (res.results ?? []).map((t) =>
    applyGenres(
      { ...normalizeTV(t), categories: ['top-series'] },
      genres.tv,
    ),
  )
}

export async function getNowPlaying() {
  const res = await fetchTmdb('/movie/now_playing?page=1')
  const genres = await getGenres()
  return (res.results ?? []).map((m) =>
    applyGenres(
      { ...normalizeMovie(m), categories: ['recent'] },
      genres.movie,
    ),
  )
}

export async function searchMulti(query) {
  if (!query?.trim()) return []
  const res = await fetchTmdb(`/search/multi?query=${encodeURIComponent(query.trim())}&page=1`)
  const results = res.results ?? []
  const genres = await getGenres()
  return results
    .filter((r) => r.media_type === 'movie' || r.media_type === 'tv')
    .slice(0, 12)
    .map((r) => {
      const item =
        r.media_type === 'movie'
          ? normalizeMovie(r)
          : normalizeTV(r)
      return applyGenres(item, r.media_type === 'movie' ? genres.movie : genres.tv)
    })
}

export async function getMovieDetails(id) {
  const numId = typeof id === 'string' && id.startsWith('movie-') ? id.replace('movie-', '') : id
  const [movie, credits, videos] = await Promise.all([
    fetchTmdb(`/movie/${numId}`),
    fetchTmdb(`/movie/${numId}/credits`),
    fetchTmdb(`/movie/${numId}/videos`),
  ])
  const genres = await getGenres()
  const trailer = (videos.results ?? []).find((v) => v.type === 'Trailer' && v.site === 'YouTube')
  const trailerUrl = trailer ? `https://www.youtube.com/embed/${trailer.key}?autoplay=1` : null
  return applyGenres(
    {
      ...normalizeMovie(movie),
      description: movie.overview ?? '',
      runtime: movie.runtime ? `${movie.runtime}m` : null,
      cast: (credits.cast ?? []).slice(0, 10).map((c) => c.name),
      genres: (movie.genres ?? []).map((g) => g.name),
      trailerUrl,
    },
    null,
  )
}

export async function getTVDetails(id) {
  const numId = typeof id === 'string' && id.startsWith('tv-') ? id.replace('tv-', '') : id
  const [tv, credits, videos] = await Promise.all([
    fetchTmdb(`/tv/${numId}`),
    fetchTmdb(`/tv/${numId}/aggregate_credits`),
    fetchTmdb(`/tv/${numId}/videos`),
  ])
  const trailer = (videos.results ?? []).find((v) => v.type === 'Trailer' && v.site === 'YouTube')
  const trailerUrl = trailer ? `https://www.youtube.com/embed/${trailer.key}?autoplay=1` : null
  const cast = (credits.cast ?? []).slice(0, 10).map((c) => c.name)
  const genres = (tv.genres ?? []).map((g) => g.name)
  const seasons = (tv.seasons ?? [])
    .filter((s) => s.season_number > 0)
    .map((s) => ({
      seasonNumber: s.season_number,
      episodes: [], // TMDB doesn't give episode video URLs; we'd need another API
    }))
  return {
    ...normalizeTV(tv),
    description: tv.overview ?? '',
    runtime: tv.episode_run_time?.[0] ? `${tv.episode_run_time[0]}m avg` : null,
    cast,
    genres,
    trailerUrl,
    seasons: seasons.length ? seasons : undefined,
  }
}

export async function getTitleDetails(id) {
  if (id.startsWith('movie-')) return getMovieDetails(id)
  if (id.startsWith('tv-')) return getTVDetails(id)
  return null
}
