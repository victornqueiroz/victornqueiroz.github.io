import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useData } from '../data/DataContext'
import { outfitMatchesSeason } from '../data/constants'
import OutfitCollage from '../components/OutfitCollage'
import SeasonChips from '../components/SeasonChips'
import { Layers, Sparkle, Check } from '../components/Icons'

// Home / main tab. Outfits are shown as adaptive item collages — no names.
export default function Outfits() {
  const navigate = useNavigate()
  const { outfits, items } = useData()
  const [season, setSeason] = useState(null)
  const [availableOnly, setAvailableOnly] = useState(false)

  const itemsById = useMemo(() => Object.fromEntries(items.map((i) => [i.id, i])), [items])

  const decorated = useMemo(
    () =>
      outfits.map((o) => {
        const its = (o.item_ids || []).map((id) => itemsById[id]).filter(Boolean)
        return {
          outfit: o,
          its,
          laundryCount: its.filter((i) => i.status === 'laundry').length,
          available: its.length > 0 && its.every((i) => i.status === 'clean'),
        }
      }),
    [outfits, itemsById],
  )

  const visible = decorated.filter(
    (d) => outfitMatchesSeason(d.its, season) && (!availableOnly || d.available),
  )

  return (
    <div className="screen">
      <div className="header">
        <span className="header__title">Outfits</span>
      </div>

      <SeasonChips value={season} onChange={setSeason} />
      <div className="chips" style={{ paddingTop: 0 }}>
        <button
          className={'chip chip--season' + (availableOnly ? ' chip--active' : '')}
          onClick={() => setAvailableOnly((v) => !v)}
        >
          <Check width={16} height={16} />
          Available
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
        ) : visible.length === 0 ? (
          <div className="empty">
            <div className="empty__title">No matching outfits</div>
            <div className="empty__sub">Try a different filter.</div>
          </div>
        ) : (
          <div className="grid">
            {visible.map(({ outfit: o, its, laundryCount }) => (
              <button key={o.id} className="card" onClick={() => navigate(`/outfit/${o.id}`)}>
                <OutfitCollage outfit={o} />
                <div className="card__body">
                  <div className="card__meta">
                    {its.length} piece{its.length === 1 ? '' : 's'}
                    {laundryCount > 0 && ` · ${laundryCount} in laundry`}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
