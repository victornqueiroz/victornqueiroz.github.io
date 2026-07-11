import { useNavigate } from 'react-router-dom'
import { useData } from '../data/DataContext'
import { Layers, Sparkle } from '../components/Icons'

// Home / main tab. Building a look starts here (via the FAB or the empty-state
// button) rather than from a dedicated Build tab.
export default function Outfits() {
  const navigate = useNavigate()
  const { outfits, photoUrls } = useData()

  return (
    <div className="screen">
      <div className="header">
        <span className="header__title">Outfits</span>
        <button
          className="chip"
          style={{ display: 'flex', alignItems: 'center', gap: 6 }}
          onClick={() => navigate('/build')}
        >
          <Sparkle width={16} height={16} />
          New
        </button>
      </div>

      <div className="content content--pad-bottom">
        {outfits.length === 0 ? (
          <div className="empty">
            <div className="empty__icon">
              <Layers width={44} height={44} />
            </div>
            <div className="empty__title">No outfits yet</div>
            <div className="empty__sub">Put a look together from what's in your closet.</div>
            <button
              className="btn btn--primary"
              style={{ maxWidth: 220, margin: '20px auto 0' }}
              onClick={() => navigate('/build')}
            >
              <Sparkle width={20} height={20} />
              Build a look
            </button>
          </div>
        ) : (
          <div className="grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {outfits.map((o) => {
              const url = o.photo_id ? photoUrls[o.photo_id] : null
              const count = (o.item_ids || []).length
              return (
                <button
                  key={o.id}
                  className="card"
                  style={{ position: 'relative' }}
                  onClick={() => navigate(`/outfit/${o.id}`)}
                >
                  {url ? (
                    <img className="card__photo" src={url} alt={o.name} loading="lazy" />
                  ) : (
                    <div className="card__ph">
                      <Layers width={30} height={30} />
                    </div>
                  )}
                  <div className="card__body">
                    <div className="card__title">{o.name}</div>
                    <div className="card__meta">
                      {count} item{count === 1 ? '' : 's'} · worn {o.wear_count}×
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
