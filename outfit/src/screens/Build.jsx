import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useData } from '../data/DataContext'
import { useBuild } from '../build/BuildContext'
import { SLOTS, CATEGORY_SINGULAR, OUTFIT_TAGS, toggleTag } from '../data/constants'
import TopBar from '../components/TopBar'
import { Chevron, Hanger, Check, Plus, X } from '../components/Icons'

// Reached from the Outfits tab (new) or from an outfit's "Edit pieces" (edit).
// The five standard slots are optional; "Add another item" appends extra pieces
// of any type, so a look can hold two tops, several accessories, etc.
export default function Build() {
  const navigate = useNavigate()
  const { getItem, photoUrls, createOutfit, updateOutfit } = useData()
  const { slots, extras, tags, editingId, reset, removeExtra, setTags } = useBuild()
  const [saving, setSaving] = useState(false)

  const slotIds = SLOTS.map((s) => slots[s.key]).filter(Boolean)
  const itemIds = [...slotIds, ...extras]
  const chosen = itemIds.length

  async function save() {
    if (chosen === 0) return
    setSaving(true)
    try {
      if (editingId) {
        await updateOutfit(editingId, { item_ids: itemIds, tags })
        const id = editingId
        reset()
        navigate(`/outfit/${id}`)
      } else {
        const outfit = await createOutfit(itemIds, tags)
        reset()
        navigate(`/outfit/${outfit.id}`, { replace: true })
      }
    } catch (err) {
      alert('Could not save. ' + err.message)
      setSaving(false)
    }
  }

  function renderPiece(item, { onRemove } = {}) {
    const url = item?.photo_id ? photoUrls[item.photo_id] : null
    return (
      <>
        {item && url ? (
          <img className="slot__thumb" src={url} alt="" />
        ) : (
          <div className="slot__thumb slot__thumb--ph">
            {item ? <Hanger width={24} height={24} /> : '+'}
          </div>
        )}
        <div className="slot__text">
          <div className="slot__name">
            {item ? CATEGORY_SINGULAR[item.category] : ''}
          </div>
          <div className="slot__val">
            {item ? (item.formality || []).join(' · ') || 'No tags' : 'Tap to add'}
          </div>
        </div>
        {onRemove ? (
          <span
            className="iconbtn"
            role="button"
            aria-label="Remove"
            onClick={(e) => {
              e.stopPropagation()
              onRemove()
            }}
          >
            <X width={20} height={20} />
          </span>
        ) : (
          <Chevron className="slot__chevron" width={20} height={20} />
        )}
      </>
    )
  }

  return (
    <div className="screen">
      <TopBar
        title={editingId ? 'Edit look' : 'Build a look'}
        onBack={() => navigate(-1)}
        right={
          chosen > 0 && !editingId ? (
            <button className="chip" onClick={reset}>
              Clear
            </button>
          ) : null
        }
      />

      <div className="content" style={{ paddingBottom: 24 }}>
        <div className="field" style={{ marginTop: 4 }}>
          <label className="field__label">Occasion · pick any</label>
          <div className="optionrow">
            {OUTFIT_TAGS.map((t) => (
              <button
                key={t}
                className={'option' + (tags.includes(t) ? ' option--active' : '')}
                onClick={() => setTags((prev) => toggleTag(prev, t))}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <p className="empty__sub" style={{ margin: '4px 2px 16px' }}>
          Tap a slot to add a piece. Add as many or as few as you like.
        </p>

        {SLOTS.map((slot) => {
          const item = slots[slot.key] ? getItem(slots[slot.key]) : null
          return (
            <button
              key={slot.key}
              className="slot"
              onClick={() => navigate(`/build/pick/${slot.key}`)}
            >
              {/* Standard slots keep their fixed label when empty. */}
              {item ? (
                renderPiece(item)
              ) : (
                <>
                  <div className="slot__thumb slot__thumb--ph">+</div>
                  <div className="slot__text">
                    <div className="slot__name">{slot.label}</div>
                    <div className="slot__val">Tap to add</div>
                  </div>
                  <Chevron className="slot__chevron" width={20} height={20} />
                </>
              )}
            </button>
          )
        })}

        {extras.map((id, idx) => {
          const item = getItem(id)
          return (
            <div key={`extra-${idx}`} className="slot">
              {renderPiece(item, { onRemove: () => removeExtra(idx) })}
            </div>
          )
        })}

        <button
          className="btn btn--ghost"
          style={{ marginTop: 4 }}
          onClick={() => navigate('/build/pick/extra')}
        >
          <Plus width={20} height={20} />
          Add another item
        </button>
      </div>

      <div className="actionbar">
        <button className="btn btn--primary" disabled={chosen === 0 || saving} onClick={save}>
          <Check width={20} height={20} />
          {chosen === 0
            ? 'Add at least one piece'
            : saving
              ? 'Saving…'
              : editingId
                ? 'Save changes'
                : 'Save outfit'}
        </button>
      </div>
    </div>
  )
}
