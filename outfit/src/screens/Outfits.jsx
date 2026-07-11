import { useNavigate } from 'react-router-dom'
import { useData } from '../data/DataContext'
import { useBuild } from '../build/BuildContext'
import OutfitCollage from '../components/OutfitCollage'
import { Layers, Sparkle } from '../components/Icons'

// Home / main tab. Outfits are shown as item collages — no names.
export default function Outfits() {
  const navigate = useNavigate()
  const { outfits } = useData()
  const { startNew } = useBuild()

  function newLook() {
    startNew()
    navigate('/build')
  }

  return (
    <div className="screen">
      <div className="header">
        <span className="header__title">Outfits</span>
        <button
          className="chip"
          style={{ display: 'flex', alignItems: 'center', gap: 6 }}
          onClick={newLook}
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
            <button className="btn btn--primary" style={{ maxWidth: 220, margin: '20px auto 0' }} onClick={newLook}>
              <Sparkle width={20} height={20} />
              Build a look
            </button>
          </div>
        ) : (
          <div className="grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {outfits.map((o) => {
              const count = (o.item_ids || []).length
              return (
                <button
                  key={o.id}
                  className="card"
                  onClick={() => navigate(`/outfit/${o.id}`)}
                >
                  <OutfitCollage outfit={o} />
                  <div className="card__body">
                    <div className="card__meta">
                      {count} piece{count === 1 ? '' : 's'} · worn {o.wear_count}×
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
