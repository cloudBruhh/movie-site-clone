import { useParams, useNavigate } from 'react-router-dom'
import { FiArrowLeft } from 'react-icons/fi'
import { useStreaming } from '../context/StreamingContext'
import VideoPlayer from '../components/VideoPlayer'

function PlayerPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getTitleById } = useStreaming()

  const item = getTitleById(id)

  return (
    <div className="mx-auto max-w-6xl px-4 pb-8 sm:px-8">
      <div className="mb-3 flex items-center justify-between gap-2 pt-2 text-sm text-white/80">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 rounded bg-white/20 px-3 py-1.5 font-medium text-white hover:bg-white/30"
        >
          <FiArrowLeft className="h-3 w-3" />
          Back
        </button>
        {item && (
          <div className="hidden text-right text-sm text-white/70 sm:block">
            <p className="font-medium text-white">{item.title}</p>
            <p>
              {item.year} • {item.genres?.slice(0, 3).join(' • ')}
            </p>
          </div>
        )}
      </div>

      <VideoPlayer sourceId={id} />
    </div>
  )
}

export default PlayerPage

