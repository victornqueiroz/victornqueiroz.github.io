import { useNavigate, useParams } from 'react-router-dom'
import { useData } from '../data/DataContext'
import { CATEGORY_LABEL } from '../data/constants'
import TopBar from '../components/TopBar'
import { Hanger, Trash, Wash, Check } from '../components/Icons'

export default function ItemDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getItem, photoUrls, updateItem, deleteItem } = useData()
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
  const isDirty = item.status === 'dirty'

  async function toggleStatus() {
    await updateItem(id, { status: isDirty ? 'clean' : 'dirty' })
  }

  async function remove() {
    if (!confirm('Delete this item? It will be removed from any outfits too.')) return
    await deleteItem(id)
    navigate('/')
  }

  return (
    <div className="screen">
      <TopBar title={CATEGORY_LABEL[item.category]} />

      {url ? (
        <img className="hero" src={url} alt={item.category} />
      ) : (
        <div className="hero hero--ph">
          <Hanger width={56} height={56} />
        </div>
      )}

      <div className="detail-body">
        <h1 className="detail-title">
          <span className={'dot ' + (isDirty ? 'dot--dirty' : 'dot--clean')} />
          {CATEGORY_LABEL[item.category]}
        </h1>

        <div className="stat-row">
          <div className="stat">
            <div className="stat__num">{item.wear_count}</div>
            <div className="stat__label">Times worn</div>
          </div>
          <div className="stat">
            <div className="stat__num">{item.last_worn || '—'}</div>
            <div className="stat__label">Last worn</div>
          </div>
        </div>

        <div className="meta-list">
          <div className="meta-list__row">
            <span className="meta-list__k">Color</span>
            <span className="meta-list__v">{item.color || '—'}</span>
          </div>
          <div className="meta-list__row">
            <span className="meta-list__k">Formality</span>
            <span className="meta-list__v">{item.formality}</span>
          </div>
          <div className="meta-list__row">
            <span className="meta-list__k">Season</span>
            <span className="meta-list__v">{item.season}</span>
          </div>
          <div className="meta-list__row">
            <span className="meta-list__k">Status</span>
            <span className="meta-list__v">{item.status}</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 22 }}>
          <button className="btn btn--ghost" onClick={toggleStatus}>
            {isDirty ? <Check width={20} height={20} /> : <Wash width={20} height={20} />}
            {isDirty ? 'Mark as clean' : 'Mark as dirty'}
          </button>
          <button className="btn btn--danger" onClick={remove}>
            <Trash width={20} height={20} />
            Delete item
          </button>
        </div>
      </div>
    </div>
  )
}
