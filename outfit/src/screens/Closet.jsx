import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useData } from '../data/DataContext'
import { CATEGORIES } from '../data/constants'
import ItemCard from '../components/ItemCard'
import TabBar from '../components/TabBar'
import { Plus, Hanger } from '../components/Icons'

const STATUS_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'clean', label: 'Clean' },
  { key: 'dirty', label: 'Dirty' },
]

export default function Closet() {
  const { items } = useData()
  const navigate = useNavigate()
  const [category, setCategory] = useState('all')
  const [status, setStatus] = useState('all')

  const filtered = useMemo(
    () =>
      items.filter(
        (i) =>
          (category === 'all' || i.category === category) &&
          (status === 'all' || i.status === status),
      ),
    [items, category, status],
  )

  return (
    <div className="screen screen--tabbed">
      <div className="topbar">
        <span className="topbar__big">Closet</span>
      </div>

      <div className="chips">
        <button
          className={'chip' + (category === 'all' ? ' chip--active' : '')}
          onClick={() => setCategory('all')}
        >
          All
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.key}
            className={'chip' + (category === c.key ? ' chip--active' : '')}
            onClick={() => setCategory(c.key)}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="chips" style={{ paddingTop: 0 }}>
        {STATUS_FILTERS.map((s) => (
          <button
            key={s.key}
            className={'chip' + (status === s.key ? ' chip--active' : '')}
            onClick={() => setStatus(s.key)}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="content content--pad-bottom">
        {filtered.length === 0 ? (
          <div className="empty">
            <div className="empty__icon">
              <Hanger width={44} height={44} />
            </div>
            <div className="empty__title">
              {items.length === 0 ? 'Your closet is empty' : 'Nothing matches'}
            </div>
            <div className="empty__sub">
              {items.length === 0
                ? 'Tap + to add your first piece.'
                : 'Try a different filter.'}
            </div>
          </div>
        ) : (
          <div className="grid">
            {filtered.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                onClick={() => navigate(`/item/${item.id}`)}
              />
            ))}
          </div>
        )}
      </div>

      <button className="fab" aria-label="Add item" onClick={() => navigate('/add-item')}>
        <Plus />
      </button>
      <TabBar />
    </div>
  )
}
