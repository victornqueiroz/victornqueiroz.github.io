import { useData } from '../data/DataContext'
import { Hanger } from './Icons'

// A collage of the outfit's pieces that adapts to how many there are:
//   1 -> full, 2 -> side by side, 3 -> one tall + two stacked, 4 -> 2x2,
//   5+ -> first three plus a "+N" tile. Pieces in the laundry get a marker.
export default function OutfitCollage({ outfit, className = '' }) {
  const { items, photoUrls } = useData()

  const list = (outfit.item_ids || []).map((id) => items.find((i) => i.id === id)).filter(Boolean)
  const n = list.length
  const cats = list.map((i) => i.category)

  // A plain top + bottom look stacks vertically: top piece on top, bottom below.
  const isTopBottom = n === 2 && cats.includes('top') && cats.includes('bottom')

  let cellItems
  let layout
  if (isTopBottom) {
    cellItems = [list.find((i) => i.category === 'top'), list.find((i) => i.category === 'bottom')]
    layout = 'collage--stack'
  } else {
    cellItems = n === 0 ? [null] : n > 4 ? list.slice(0, 3) : list
    layout = 'collage--n' + Math.min(Math.max(n, 1), 4)
  }

  function cell(it, key) {
    const url = it?.photo_id ? photoUrls[it.photo_id] : null
    return (
      <div className="collage__cell" key={key}>
        {it ? (
          url ? (
            <img src={url} alt="" />
          ) : (
            <div className="collage__ph">
              <Hanger width={20} height={20} />
            </div>
          )
        ) : (
          <div className="collage__empty" />
        )}
        {it?.status === 'laundry' && <span className="collage__laundry" title="In laundry" />}
      </div>
    )
  }

  return (
    <div className={`collage ${layout} ${className}`}>
      {cellItems.map((it, i) => cell(it, i))}
      {n > 4 && (
        <div className="collage__cell" key="more">
          <div className="collage__more">+{n - 3}</div>
        </div>
      )}
    </div>
  )
}
