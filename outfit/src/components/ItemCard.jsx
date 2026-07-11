import { useData } from '../data/DataContext'
import { CATEGORY_SINGULAR } from '../data/constants'
import { Hanger } from './Icons'

// A single closet item tile. `onClick` overrides the default navigate-to-detail
// (used by the slot picker for selection instead).
export default function ItemCard({ item, onClick }) {
  const { photoUrls } = useData()
  const url = item.photo_id ? photoUrls[item.photo_id] : null
  const meta = [...(item.formality || []), ...(item.season || [])].join(' · ')

  return (
    <button className="card" onClick={onClick} style={{ position: 'relative' }}>
      {item.status === 'laundry' && <span className="badge badge--laundry">Laundry</span>}
      {url ? (
        <img className="card__photo" src={url} alt={item.category} loading="lazy" />
      ) : (
        <div className="card__ph">
          <Hanger width={30} height={30} />
        </div>
      )}
      <div className="card__body">
        <div className="card__title">
          <span className={'dot ' + (item.status === 'laundry' ? 'dot--laundry' : 'dot--clean')} />
          {CATEGORY_SINGULAR[item.category]}
        </div>
        <div className="card__meta">{meta || 'No tags'}</div>
      </div>
    </button>
  )
}
