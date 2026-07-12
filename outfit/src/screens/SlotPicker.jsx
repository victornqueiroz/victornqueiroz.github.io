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
  const { slots, extras, setSlot, clearSlot, addExtra } = useBuild()

  const isExtra = slot === 'extra'
  const slotDef = SLOTS.find((s) => s.key === slot)

  const options = useMemo(() => {
    const clean = items.filter((i) => i.status === 'clean')
    if (isExtra) {
      // Any clean item, excluding pieces already in the look.
      const used = new Set([...Object.values(slots), ...extras])
      return clean.filter((i) => !used.has(i.id))
    }
    return slotDef ? clean.filter((i) => i.category === slotDef.category) : []
  }, [items, isExtra, slotDef, slots, extras])

  if (!isExtra && !slotDef) {
    return (
      <div className="screen">
        <TopBar title="Pick" />
      </div>
    )
  }

  function pick(itemId) {
    if (isExtra) addExtra(itemId)
    else setSlot(slot, itemId)
    navigate('/build')
  }

  const title = isExtra ? 'Add a piece' : `Pick ${slotDef.label}`
  const emptyLabel = isExtra
    ? 'No more clean items'
    : `No clean ${CATEGORY_SINGULAR[slotDef.category]} items`

  return (
    <div className="screen">
      <TopBar
        title={title}
        right={
          !isExtra && slots[slot] ? (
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
            <div className="empty__title">{emptyLabel}</div>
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
