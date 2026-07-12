import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useData } from '../data/DataContext'
import ItemCard from '../components/ItemCard'
import { Wash } from '../components/Icons'

// Everything currently in the laundry. Two actions: "Select" to pick items,
// then "Return to closet" to send the selected ones back to clean. With no
// selection mode, tapping a piece opens it.
export default function Laundry() {
  const { items, setItemsStatus } = useData()
  const navigate = useNavigate()
  const [selectMode, setSelectMode] = useState(false)
  const [selected, setSelected] = useState([])

  const laundry = useMemo(() => items.filter((i) => i.status === 'laundry'), [items])

  function toggleMode() {
    setSelectMode((on) => {
      if (on) setSelected([])
      return !on
    })
  }

  function onCard(item) {
    if (selectMode) {
      setSelected((prev) =>
        prev.includes(item.id) ? prev.filter((x) => x !== item.id) : [...prev, item.id],
      )
    } else {
      navigate(`/item/${item.id}`)
    }
  }

  // With a selection, return just those. With none, return the whole laundry.
  async function returnToCloset() {
    const ids = selected.length > 0 ? selected : laundry.map((i) => i.id)
    if (ids.length === 0) return
    await setItemsStatus(ids, 'clean')
    setSelected([])
    setSelectMode(false)
  }

  return (
    <div className="screen">
      <div className="header">
        <span className="header__title">Laundry</span>
      </div>

      {laundry.length > 0 && (
        <div className="toolbar">
          <button className="btn btn--ghost btn--sm" onClick={toggleMode}>
            {selectMode ? 'Cancel' : 'Select'}
          </button>
          <button className="btn btn--primary btn--sm" onClick={returnToCloset}>
            {selected.length ? `Return to closet (${selected.length})` : 'Return all to closet'}
          </button>
        </div>
      )}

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
          <div className="grid">
            {laundry.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                selected={selectMode && selected.includes(item.id)}
                onClick={() => onCard(item)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
