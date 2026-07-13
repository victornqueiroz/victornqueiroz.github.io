import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useData } from '../data/DataContext'
import { CATEGORIES, matchesSeason, OUTFIT_TAGS } from '../data/constants'
import ItemCard from '../components/ItemCard'
import SeasonChips from '../components/SeasonChips'
import { Hanger, Check } from '../components/Icons'

// Closet: one horizontal carousel per clothing type. Same filters as the
// Outfits tab (season + available + occasion); thumbnails are photo-only.
export default function Closet() {
  const { items, outfits } = useData()
  const navigate = useNavigate()
  const [season, setSeason] = useState(null)
  const [availableOnly, setAvailableOnly] = useState(false)
  const [occasion, setOccasion] = useState(null)

  // Items worn in at least one outfit tagged with the selected occasion.
  const occasionItemIds = useMemo(() => {
    if (!occasion) return null
    const ids = new Set()
    for (const o of outfits) {
      if ((o.tags || []).includes(occasion)) (o.item_ids || []).forEach((id) => ids.add(id))
    }
    return ids
  }, [outfits, occasion])

  const byCategory = useMemo(() => {
    const filtered = items.filter(
      (i) =>
        matchesSeason(i, season) &&
        (!availableOnly || i.status === 'clean') &&
        (!occasionItemIds || occasionItemIds.has(i.id)),
    )
    return CATEGORIES.map((c) => ({
      ...c,
      items: filtered.filter((i) => i.category === c.key),
    }))
  }, [items, season, availableOnly, occasionItemIds])

  const hasAny = byCategory.some((c) => c.items.length > 0)

  return (
    <div className="screen">
      <div className="header">
        <span className="header__title">Closet</span>
      </div>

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

      <div className="content content--pad-bottom" style={{ padding: '0 0 96px' }}>
        {!hasAny ? (
          <div className="empty">
            <div className="empty__icon">
              <Hanger width={44} height={44} />
            </div>
            <div className="empty__title">
              {items.length === 0 ? 'Your closet is empty' : 'Nothing matches'}
            </div>
            <div className="empty__sub">
              {items.length === 0 ? 'Tap + to add your first piece.' : 'Try a different filter.'}
            </div>
          </div>
        ) : (
          byCategory
            .filter((c) => c.items.length > 0)
            .map((c) => (
              <section className="row" key={c.key}>
                <div className="row__head">
                  <span className="row__title">{c.label}</span>
                  <span className="row__count">{c.items.length}</span>
                </div>
                <div className="carousel">
                  {c.items.map((item) => (
                    <ItemCard
                      key={item.id}
                      item={item}
                      photoOnly
                      onClick={() => navigate(`/item/${item.id}`)}
                    />
                  ))}
                </div>
              </section>
            ))
        )}
      </div>
    </div>
  )
}
