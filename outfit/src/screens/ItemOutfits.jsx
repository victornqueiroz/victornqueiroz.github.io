import { useNavigate, useParams } from 'react-router-dom'
import { useData } from '../data/DataContext'
import { CATEGORY_SINGULAR, outfitLabels } from '../data/constants'
import OutfitImage from '../components/OutfitImage'
import TopBar from '../components/TopBar'
import { Layers } from '../components/Icons'

// All outfits that contain a given item.
export default function ItemOutfits() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getItem, outfits } = useData()
  const item = getItem(id)

  const list = outfits.filter((o) => (o.item_ids || []).includes(id))

  return (
    <div className="screen">
      <TopBar title={item ? `${CATEGORY_SINGULAR[item.category]} · outfits` : 'Outfits'} />

      <div className="content content--pad-bottom">
        {list.length === 0 ? (
          <div className="empty">
            <div className="empty__icon">
              <Layers width={44} height={44} />
            </div>
            <div className="empty__title">Not in any outfit yet</div>
            <div className="empty__sub">Add this piece to a look from its page.</div>
          </div>
        ) : (
          <div className="grid">
            {list.map((o) => (
              <button key={o.id} className="card" onClick={() => navigate(`/outfit/${o.id}`)}>
                <OutfitImage outfit={o} variant="card" />
                <div className="card__body">
                  <div className="pill-row" style={{ justifyContent: 'flex-start', margin: 0 }}>
                    {outfitLabels(o, outfits).map((label) => (
                      <span className="tag" key={label}>
                        {label}
                      </span>
                    ))}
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
