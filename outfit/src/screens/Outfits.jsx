import { useNavigate } from 'react-router-dom'
import { useData } from '../data/DataContext'
import TabBar from '../components/TabBar'
import { Layers, Sparkle } from '../components/Icons'

export default function Outfits() {
  const navigate = useNavigate()
  const { outfits, photoUrls } = useData()

  return (
    <div className="screen screen--tabbed">
      <div className="topbar">
        <span className="topbar__big">Outfits</span>
      </div>

      <div className="content content--pad-bottom">
        {outfits.length === 0 ? (
          <div className="empty">
            <div className="empty__icon">
              <Layers width={44} height={44} />
            </div>
            <div className="empty__title">No outfits yet</div>
            <div className="empty__sub">Head to Build to put a look together.</div>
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
          <div className="grid">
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

      <TabBar />
    </div>
  )
}
