import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useData } from '../data/DataContext'
import ItemCard from '../components/ItemCard'
import { Wash } from '../components/Icons'

// Everything currently marked as laundry. Tap a piece to open it and send it
// back to clean.
export default function Laundry() {
  const { items } = useData()
  const navigate = useNavigate()

  const laundry = useMemo(() => items.filter((i) => i.status === 'laundry'), [items])

  return (
    <div className="screen">
      <div className="header">
        <span className="header__title">Laundry</span>
      </div>

      <div className="content content--pad-bottom">
        {laundry.length === 0 ? (
          <div className="empty">
            <div className="empty__icon">
              <Wash width={44} height={44} />
            </div>
            <div className="empty__title">Laundry's all done</div>
            <div className="empty__sub">Items you send to laundry show up here.</div>
          </div>
        ) : (
          <div className="grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {laundry.map((item) => (
              <ItemCard key={item.id} item={item} onClick={() => navigate(`/item/${item.id}`)} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
