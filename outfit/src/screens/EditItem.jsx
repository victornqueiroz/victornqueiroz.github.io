import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useData } from '../data/DataContext'
import { CATEGORIES, FORMALITY, SEASON } from '../data/constants'
import TopBar from '../components/TopBar'
import { Check, Trash } from '../components/Icons'

// Editing tags lives here (off the item detail screen), along with delete —
// keeping the detail screen focused on daily actions.
export default function EditItem() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getItem, updateItem, deleteItem } = useData()
  const item = getItem(id)

  const [category, setCategory] = useState(item?.category ?? 'top')
  const [color, setColor] = useState(item?.color ?? '')
  const [formality, setFormality] = useState(item?.formality ?? 'casual')
  const [season, setSeason] = useState(item?.season ?? 'all season')
  const [saving, setSaving] = useState(false)

  if (!item) {
    return (
      <div className="screen">
        <TopBar title="Edit" />
        <div className="empty">
          <div className="empty__title">Item not found</div>
        </div>
      </div>
    )
  }

  async function save() {
    setSaving(true)
    await updateItem(id, { category, color, formality, season })
    navigate(-1)
  }

  async function remove() {
    if (!confirm('Delete this item? It will be removed from any outfits too.')) return
    await deleteItem(id)
    navigate('/closet')
  }

  return (
    <div className="screen">
      <TopBar title="Edit item" />

      <div className="content">
        <div className="field">
          <label className="field__label">Category</label>
          <div className="optionrow">
            {CATEGORIES.map((c) => (
              <button
                key={c.key}
                className={'option' + (category === c.key ? ' option--active' : '')}
                onClick={() => setCategory(c.key)}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label className="field__label">Color</label>
          <input
            className="input"
            placeholder="e.g. charcoal, cream"
            value={color}
            onChange={(e) => setColor(e.target.value)}
          />
        </div>

        <div className="field">
          <label className="field__label">Formality</label>
          <div className="optionrow">
            {FORMALITY.map((f) => (
              <button
                key={f}
                className={'option' + (formality === f ? ' option--active' : '')}
                onClick={() => setFormality(f)}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label className="field__label">Season</label>
          <div className="optionrow">
            {SEASON.map((s) => (
              <button
                key={s}
                className={'option' + (season === s ? ' option--active' : '')}
                onClick={() => setSeason(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <button className="btn btn--danger" onClick={remove}>
          <Trash width={20} height={20} />
          Delete item
        </button>
      </div>

      <div className="actionbar">
        <button className="btn btn--primary" disabled={saving} onClick={save}>
          <Check width={20} height={20} />
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </div>
  )
}
