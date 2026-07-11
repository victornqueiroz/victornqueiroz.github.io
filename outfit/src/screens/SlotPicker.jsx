import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useData } from '../data/DataContext'
import { useBuild } from '../build/BuildContext'
import { SLOTS, CATEGORY_SINGULAR } from '../data/constants'
import ItemCard from '../components/ItemCard'
import TopBar from '../components/TopBar'
import { Hanger } from '../components/Icons'

export default function SlotPicker() {
  const { slot } = useParams()
  const navigate = useNavigate()
  const { items } = useData()
  const { selection, setSlot, clearSlot } = useBuild()

  const slotDef = SLOTS.find((s) => s.key === slot)
  // Only clean items in this category are pickable.
  const options = useMemo(
    () =>
      slotDef
        ? items.filter((i) => i.category === slotDef.category && i.status === 'clean')
        : [],
    [items, slotDef],
  )

  if (!slotDef) {
    return (
      <div className="screen">
        <TopBar title="Pick" />
      </div>
    )
  }

  function pick(itemId) {
    setSlot(slot, itemId)
    navigate('/build')
  }

  return (
    <div className="screen">
      <TopBar
        title={`Pick ${slotDef.label}`}
        right={
          selection[slot] ? (
            <button
              className="chip"
              onClick={() => {
                clearSlot(slot)
                navigate('/build')
              }}
            >
              Remove
            </button>
          ) : null
        }
      />

      <div className="content">
        {options.length === 0 ? (
          <div className="empty">
            <div className="empty__icon">
              <Hanger width={44} height={44} />
            </div>
            <div className="empty__title">No clean {CATEGORY_SINGULAR[slotDef.category]} items</div>
            <div className="empty__sub">Add one, or mark something clean in your closet.</div>
          </div>
        ) : (
          <div className="grid">
            {options.map((item) => (
              <ItemCard key={item.id} item={item} onClick={() => pick(item.id)} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
