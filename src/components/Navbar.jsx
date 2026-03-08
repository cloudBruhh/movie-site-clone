import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { FiSearch, FiChevronDown, FiUser } from 'react-icons/fi'
import { useStreaming } from '../context/StreamingContext'

const categories = [
  { label: 'Movies', filter: (t) => t.type === 'movie' },
  { label: 'TV Shows', filter: (t) => t.type === 'series' },
  { label: 'Trending', filter: (t) => t.categories?.includes('trending') },
  { label: 'New Releases', filter: (t) => t.categories?.includes('new') || t.categories?.includes('recent') },
]

function Navbar() {
  const { search, searchResults, searchLoading } = useStreaming()
  const [query, setQuery] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const [openCategory, setOpenCategory] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const navigate = useNavigate()
  const debounceRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!query.trim()) return
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      search(query)
      debounceRef.current = null
    }, 300)
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [query, search])

  const displaySuggestions = searchResults
  const showDropdown = isFocused && query.trim() && (displaySuggestions.length > 0 || searchLoading)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (displaySuggestions[0]) {
      navigate(`/title/${displaySuggestions[0].id}`)
      setQuery('')
      setIsFocused(false)
    }
  }

  return (
    <header
      className={`fixed left-0 right-0 top-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-[#141414] shadow-netflix' : 'bg-gradient-to-b from-black/80 to-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-[1920px] items-center gap-6 px-4 py-3 sm:px-8 lg:px-12">
        <Link to="/" className="flex items-center gap-8 shrink-0">
          <span className="text-2xl font-bold text-[#E50914]">SPECTRA</span>
          <nav className="hidden items-center gap-5 text-sm font-medium text-white/90 md:flex">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `transition-colors hover:text-white ${isActive ? 'text-white font-semibold' : 'text-white/80'}`
              }
            >
              Home
            </NavLink>
            <NavLink
              to="/"
              className="text-white/80 transition-colors hover:text-white"
            >
              TV Shows
            </NavLink>
            <NavLink
              to="/"
              className="text-white/80 transition-colors hover:text-white"
            >
              Movies
            </NavLink>
            <NavLink
              to="/"
              className="text-white/80 transition-colors hover:text-white"
            >
              My List
            </NavLink>
            <button
              type="button"
              onClick={() => setOpenCategory((v) => !v)}
              className="inline-flex items-center gap-1 text-white/80 transition-colors hover:text-white"
              aria-expanded={openCategory}
            >
              Browse
              <FiChevronDown className="h-3.5 w-3.5" />
            </button>
          </nav>
        </Link>

        <form
          onSubmit={handleSubmit}
          className="relative ml-auto flex max-w-[200px] items-center sm:max-w-[280px]"
          role="search"
        >
          <div className="flex w-full items-center gap-2 rounded-md bg-white/10 px-3 py-1.5 transition-colors focus-within:bg-white/20">
            <FiSearch className="h-4 w-4 shrink-0 text-white/70" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setTimeout(() => setIsFocused(false), 150)}
              placeholder="Search"
              className="w-full bg-transparent text-sm text-white placeholder:text-white/50 focus:outline-none"
              aria-label="Search"
            />
            {searchLoading && (
              <div className="h-3 w-3 shrink-0 animate-spin rounded-full border-2 border-[#E50914] border-t-transparent" />
            )}
          </div>

          {showDropdown && (
            <div className="absolute left-0 right-0 top-full z-30 mt-1 max-h-80 overflow-y-auto rounded bg-[#181818] py-2 shadow-netflix">
              {searchLoading && displaySuggestions.length === 0 ? (
                <p className="px-4 py-6 text-sm text-white/60">Searching...</p>
              ) : (
                <ul className="py-1">
                  {displaySuggestions.slice(0, 8).map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          navigate(`/title/${item.id}`)
                          setQuery('')
                          setIsFocused(false)
                        }}
                        className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm text-white hover:bg-white/10"
                      >
                        <span className="truncate">{item.title}</span>
                        <span className="shrink-0 text-xs text-white/50">
                          {item.year} · {item.type}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </form>

        <button
          type="button"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white/10 text-white hover:bg-white/20"
          aria-label="Profile"
        >
          <FiUser className="h-4 w-4" />
        </button>
      </div>

      {openCategory && (
        <div className="border-t border-white/10 bg-[#181818] px-4 py-3 sm:px-8 lg:px-12">
          <div className="mx-auto flex max-w-[1920px] flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat.label}
                type="button"
                className="rounded px-3 py-1.5 text-sm text-white/80 hover:bg-white/10 hover:text-white"
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar
