import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useData } from '../data/DataContext'
import { outfitMatchesSeason, outfitLabels, OUTFIT_TAGS } from '../data/constants'
import OutfitCollage from '../components/OutfitCollage'
import SeasonChips from '../components/SeasonChips'
import { Layers, Sparkle, Check } from '../components/Icons'

// Home / main tab. Outfits fill the page height and scroll horizontally as a
// carousel (about 1.5 cards visible). Each card is labelled by its occasion
// tags and per-tag number (e.g. "Hangout #2").
export default function Outfits() {
  const navigate = useNavigate()
  const { outfits, items } = useData()
  const [season, setSeason] = useState(null)
  const [occasion, setOccasion] = useState(null)
  const [availableOnly, setAvailableOnly] = useState(false)

  const itemsById = useMemo(() => Object.fromEntries(items.map((i) => [i.id, i])), [items])

  const decorated = useMemo(
    () =>
      outfits.map((o) => {
        const its = (o.item_ids || []).map((id) => itemsById[id]).filter(Boolean)
        return {
          outfit: o,
          its,
          available: its.length > 0 && its.every((i) => i.status === 'clean'),
        }
      }),
    [outfits, itemsById],
  )

  const visible = decorated.filter(
    (d) =>
      outfitMatchesSeason(d.its, season) &&
      (!occasion || (d.outfit.tags || []).includes(occasion)) &&
      (!availableOnly || d.available),
  )

  const filters = (
    <>
      <SeasonChips value={season} onChange={setSeason} />
      <div className="chips chips--wrap">
        <button
          className={'chip' + (availableOnly ? ' chip--active' : '')}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          onClick={() => setAvailableOnly((v) => !v)}
        >
          <Check width={16} height={16} />
          Available
        </button>
        {OUTFIT_TAGS.map((t) => (
          <button
            key={t}
            className={'chip' + (occasion === t ? ' chip--active' : '')}
            style={{ textTransform: 'capitalize' }}
            onClick={() => setOccasion(occasion === t ? null : t)}
          >
            {t}
          </button>
        ))}
      </div>
    </>
  )

  return (
    <div className="screen screen--fill">
      <div className="header">
        <span className="header__title">Outfits</span>
      </div>

      {outfits.length === 0 ? (
        <div className="content">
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
        </div>
      ) : (
        <>
          {filters}
          {visible.length === 0 ? (
            <div className="content">
              <div className="empty">
                <div className="empty__title">No matching outfits</div>
                <div className="empty__sub">Try a different filter.</div>
              </div>
            </div>
          ) : (
            <div className="outfit-carousel">
              {visible.map(({ outfit: o }) => (
                <button
                  key={o.id}
                  className="outfit-slide"
                  onClick={() => navigate(`/outfit/${o.id}`)}
                >
                  <OutfitCollage outfit={o} column />
                  <div className="outfit-slide__scrim" />
                  <div className="outfit-slide__tags">
                    {outfitLabels(o, outfits).map((label) => (
                      <span className="pill" key={label}>
                        {label}
                      </span>
                    ))}
                  </div>
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
