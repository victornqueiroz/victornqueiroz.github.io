import { useData } from '../data/DataContext'
import { Hanger } from './Icons'

// A collage of the outfit's pieces.
// - `column`: one column, one row per item (used on the Outfits carousel).
// - otherwise it adapts to the count (1 full, 2 side-by-side, 3 tall+two,
//   4 grid, 5+ shows three + a "+N" tile). Pieces in the laundry get a marker.
// `onItemClick(item)` makes each occupied cell tappable (used on the outfit
// detail to jump to that item's other outfits).
export default function OutfitCollage({ outfit, className = '', column = false, onItemClick }) {
  const { items, photoUrls } = useData()

  const list = (outfit.item_ids || []).map((id) => items.find((i) => i.id === id)).filter(Boolean)
  const n = list.length
  const cats = list.map((i) => i.category)

  function cell(it, key) {
    const url = it?.photo_id ? photoUrls[it.photo_id] : null
    const inner = (
      <>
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
      </>
    )
    if (onItemClick && it) {
      return (
        <button
          className="collage__cell collage__cell--tap"
          key={key}
          onClick={(e) => {
            e.stopPropagation()
            onItemClick(it)
          }}
        >
          {inner}
        </button>
      )
    }
    return (
      <div className="collage__cell" key={key}>
        {inner}
      </div>
    )
  }

  // One item per row, single column.
  if (column) {
    const cells = n ? list : [null]
    return (
      <div
        className={'collage collage--column ' + className}
        style={{ gridTemplateRows: `repeat(${cells.length}, 1fr)` }}
      >
        {cells.map((it, i) => cell(it, i))}
      </div>
    )
  }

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
