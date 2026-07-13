import { useData } from '../data/DataContext'
import { CATEGORY_SINGULAR } from '../data/constants'
import { Hanger, Check } from './Icons'

// A single closet item tile. `onClick` overrides the default navigate-to-detail
// (used by the slot picker and laundry selection instead). When `selected` is
// set the tile shows a check and a ring. `photoOnly` hides the tags/description.
export default function ItemCard({ item, onClick, selected, photoOnly }) {
  const { photoUrls } = useData()
  const url = item.photo_id ? photoUrls[item.photo_id] : null
  const meta = [
    ...(item.occasions || []),
    ...(item.formality || []),
    ...(item.season || []),
    ...(item.extras || []),
  ].join(' · ')

  return (
    <button
      className={'card' + (selected ? ' card--selected' : '')}
      onClick={onClick}
      style={{ position: 'relative' }}
    >
      {selected && (
        <span className="card__check">
          <Check width={16} height={16} />
        </span>
      )}
      {!selected && item.status === 'laundry' && (
        <span className="badge badge--laundry">Laundry</span>
      )}
      {url ? (
        <img className="card__photo" src={url} alt={item.category} loading="lazy" />
      ) : (
        <div className="card__ph">
          <Hanger width={30} height={30} />
        </div>
      )}
      {!photoOnly && (
        <div className="card__body">
          <div className="card__title">
            <span
              className={'dot ' + (item.status === 'laundry' ? 'dot--laundry' : 'dot--clean')}
            />
            {CATEGORY_SINGULAR[item.category]}
          </div>
          <div className="card__meta">{meta || 'No tags'}</div>
        </div>
      )}
    </button>
  )
}
