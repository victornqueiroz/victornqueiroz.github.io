import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useData } from '../data/DataContext'
import { useBuild } from '../build/BuildContext'
import { CATEGORY_SINGULAR } from '../data/constants'
import OutfitCollage from '../components/OutfitCollage'
import TopBar from '../components/TopBar'
import { Trash, Check, Pencil, Hanger } from '../components/Icons'

export default function OutfitDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getOutfit, getItem, photoUrls, wearOutfit, deleteOutfit } = useData()
  const { loadForEdit } = useBuild()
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

  const items = (outfit.item_ids || []).map((iid) => ({ id: iid, item: getItem(iid) }))

  async function wore() {
    await wearOutfit(id)
    setToast('Logged — wore it today')
    setTimeout(() => setToast(null), 1800)
  }

  function editPieces() {
    // Seed the builder with this outfit's pieces. The first of each category
    // fills its standard slot; any additional pieces become extras.
    const slotMap = {}
    const extras = []
    for (const { id: iid, item } of items) {
      if (!item) continue
      if (!slotMap[item.category]) slotMap[item.category] = iid
      else extras.push(iid)
    }
    loadForEdit(id, { slots: slotMap, extras })
    navigate('/build')
  }

  async function remove() {
    if (!confirm('Delete this outfit? Your items stay in the closet.')) return
    await deleteOutfit(id)
    navigate('/')
  }

  return (
    <div className="screen">
      <TopBar title="Outfit" />

      <OutfitCollage outfit={outfit} className="collage--hero" />

      <div className="detail-body">
        <div className="stat-row" style={{ marginTop: 4 }}>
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
              <button key={iid} className="itemline" onClick={() => navigate(`/item/${iid}`)}>
                {item.photo_id && photoUrls[item.photo_id] ? (
                  <img className="itemline__thumb" src={photoUrls[item.photo_id]} alt="" />
                ) : (
                  <div
                    className="itemline__thumb slot__thumb--ph"
                    style={{ display: 'grid', placeItems: 'center' }}
                  >
                    <Hanger width={20} height={20} />
                  </div>
                )}
                <div style={{ flex: 1 }}>
                  <div className="itemline__name">{CATEGORY_SINGULAR[item.category]}</div>
                  <div className="itemline__meta">
                    {(item.formality || []).join(' · ') || '—'}
                  </div>
                </div>
                <span className={'dot ' + (item.status === 'laundry' ? 'dot--laundry' : 'dot--clean')} />
              </button>
            ) : (
              <div key={iid} className="itemline itemline--gone">
                <div className="itemline__thumb" />
                <div className="itemline__name">Item removed</div>
              </div>
            ),
          )}
        </div>

        <div className="actions">
          <button className="btn btn--primary" onClick={wore}>
            <Check width={20} height={20} />
            Wore it today
          </button>
          <button className="btn btn--ghost" onClick={editPieces}>
            <Pencil width={20} height={20} />
            Edit pieces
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
