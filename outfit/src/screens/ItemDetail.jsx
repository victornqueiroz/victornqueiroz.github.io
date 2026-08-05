import { useNavigate, useParams } from 'react-router-dom'
import { useData } from '../data/DataContext'
import { useBuild } from '../build/BuildContext'
import { CATEGORY_SINGULAR } from '../data/constants'
import TopBar from '../components/TopBar'
import { Hanger, Wash, Check, Sparkle, Pencil, Layers } from '../components/Icons'

export default function ItemDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getItem, photoUrls, updateItem } = useData()
  const { startNew } = useBuild()
  const item = getItem(id)

  if (!item) {
    return (
      <div className="screen">
        <TopBar title="Item" />
        <div className="empty">
          <div className="empty__title">Item not found</div>
        </div>
      </div>
    )
  }

  const url = item.photo_id ? photoUrls[item.photo_id] : null
  const isLaundry = item.status === 'laundry'
  const tags = [
    ...(item.occasions || []),
    ...(item.formality || []),
    ...(item.season || []),
    ...(item.extras || []),
  ]

  async function toggleLaundry() {
    await updateItem(id, { status: isLaundry ? 'clean' : 'laundry' })
  }

  function addToOutfit() {
    // Start a fresh look seeded with this item in its slot, then open the builder.
    startNew({ [item.category]: item.id })
    navigate('/build')
  }

  return (
    <div className="screen">
      <TopBar title={CATEGORY_SINGULAR[item.category]} />

      <div className="detail-body">
        {/* The photo is tappable — a shortcut into editing. */}
        <button
          onClick={() => navigate(`/item/${id}/edit`)}
          style={{ display: 'block', width: '100%', padding: 0 }}
          aria-label="Edit item"
        >
          {url ? (
            <img className="item-photo" src={url} alt={item.category} />
          ) : (
            <div className="item-photo item-photo--ph">
              <Hanger width={44} height={44} />
            </div>
          )}
        </button>

        <h1 className="detail-title" style={{ marginTop: 16, marginBottom: 4 }}>
          <span className={'dot ' + (isLaundry ? 'dot--laundry' : 'dot--clean')} />
          {CATEGORY_SINGULAR[item.category]}
        </h1>

        {(item.color || item.description) && (
          <p style={{ margin: '0 0 16px', fontSize: 16, color: 'var(--ink-soft)', textTransform: 'capitalize', fontWeight: '500' }}>
            {item.color} {item.description}
          </p>
        )}

        <div className="tagline">
          {tags.length ? (
            tags.map((t, i) => (
              <span className="tag" key={i}>
                {t}
              </span>
            ))
          ) : (
            <span className="tag">no details</span>
          )}
        </div>

        <div className="actions">
          <button className="btn btn--primary" onClick={toggleLaundry}>
            {isLaundry ? <Check width={20} height={20} /> : <Wash width={20} height={20} />}
            {isLaundry ? 'Back to clean' : 'Send to laundry'}
          </button>
          <button className="btn btn--ghost" onClick={addToOutfit}>
            <Sparkle width={20} height={20} />
            Add to outfit
          </button>
          <button className="btn btn--ghost" onClick={() => navigate(`/item/${id}/outfits`)}>
            <Layers width={20} height={20} />
            Outfits with this item
          </button>
          <button className="btn btn--ghost" onClick={() => navigate(`/item/${id}/edit`)}>
            <Pencil width={20} height={20} />
            Edit item
          </button>
        </div>
      </div>
    </div>
  )
}
