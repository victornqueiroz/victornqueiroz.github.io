import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useData } from '../data/DataContext'
import { CATEGORY_SINGULAR } from '../data/constants'
import TopBar from '../components/TopBar'
import { Layers, Trash, Check, Hanger } from '../components/Icons'

export default function OutfitDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getOutfit, getItem, photoUrls, wearOutfit, deleteOutfit } = useData()
  const [toast, setToast] = useState(null)

  const outfit = getOutfit(id)

  if (!outfit) {
    return (
      <div className="screen">
        <TopBar title="Outfit" />
        <div className="empty">
          <div className="empty__title">Outfit not found</div>
        </div>
      </div>
    )
  }

  const url = outfit.photo_id ? photoUrls[outfit.photo_id] : null
  const items = (outfit.item_ids || []).map((iid) => ({ id: iid, item: getItem(iid) }))

  async function wore() {
    await wearOutfit(id)
    setToast('Logged — items marked dirty')
    setTimeout(() => setToast(null), 1800)
  }

  async function remove() {
    if (!confirm('Delete this outfit? Your items stay in the closet.')) return
    await deleteOutfit(id)
    navigate('/outfits')
  }

  return (
    <div className="screen">
      <TopBar title={outfit.name} />

      {url ? (
        <img className="hero" src={url} alt={outfit.name} />
      ) : (
        <div className="hero hero--ph">
          <Layers width={56} height={56} />
        </div>
      )}

      <div className="detail-body">
        <h1 className="detail-title">{outfit.name}</h1>

        <div className="stat-row">
          <div className="stat">
            <div className="stat__num">{outfit.wear_count}</div>
            <div className="stat__label">Times worn</div>
          </div>
          <div className="stat">
            <div className="stat__num">{outfit.last_worn || '—'}</div>
            <div className="stat__label">Last worn</div>
          </div>
        </div>

        <div className="section-label" style={{ marginTop: 8 }}>
          Pieces
        </div>
        <div>
          {items.map(({ id: iid, item }) =>
            item ? (
              <button
                key={iid}
                className="itemline"
                onClick={() => navigate(`/item/${iid}`)}
              >
                {item.photo_id && photoUrls[item.photo_id] ? (
                  <img className="itemline__thumb" src={photoUrls[item.photo_id]} alt="" />
                ) : (
                  <div className="itemline__thumb slot__thumb--ph" style={{ display: 'grid', placeItems: 'center' }}>
                    <Hanger width={20} height={20} />
                  </div>
                )}
                <div style={{ flex: 1 }}>
                  <div className="itemline__name">{CATEGORY_SINGULAR[item.category]}</div>
                  <div className="itemline__meta">
                    {[item.color, item.formality].filter(Boolean).join(' · ') || '—'}
                  </div>
                </div>
                <span className={'dot ' + (item.status === 'dirty' ? 'dot--dirty' : 'dot--clean')} />
              </button>
            ) : (
              <div key={iid} className="itemline itemline--gone">
                <div className="itemline__thumb" />
                <div className="itemline__name">Item removed</div>
              </div>
            ),
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 22 }}>
          <button className="btn btn--primary" onClick={wore}>
            <Check width={20} height={20} />
            Wore it today
          </button>
          <button className="btn btn--danger" onClick={remove}>
            <Trash width={20} height={20} />
            Delete outfit
          </button>
        </div>
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}
