import { useData } from '../data/DataContext'
import { Hanger } from './Icons'

// A 2x2 collage of the outfit's pieces:
//   top-left = top       top-right = accessory (or outerwear if no accessory)
//   bottom-left = bottom  bottom-right = shoes
export default function OutfitCollage({ outfit, className = '' }) {
  const { items, photoUrls } = useData()

  const byCat = {}
  for (const id of outfit.item_ids || []) {
    const it = items.find((i) => i.id === id)
    if (it && !byCat[it.category]) byCat[it.category] = it
  }

  // Row-major order for the grid: TL, TR, BL, BR.
  const quads = [byCat.top, byCat.accessory || byCat.outerwear, byCat.bottom, byCat.shoes]

  return (
    <div className={'collage ' + className}>
      {quads.map((it, idx) => {
        const url = it?.photo_id ? photoUrls[it.photo_id] : null
        return (
          <div className="collage__cell" key={idx}>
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
          </div>
        )
      })}
    </div>
  )
}
