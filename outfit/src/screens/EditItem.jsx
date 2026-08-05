import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useData } from '../data/DataContext'
import { CATEGORIES, FORMALITY, SEASON, EXTRAS, OUTFIT_TAGS, toggleTag } from '../data/constants'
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
  const [formality, setFormality] = useState(item?.formality ?? [])
  const [season, setSeason] = useState(item?.season ?? [])
  const [extras, setExtras] = useState(item?.extras ?? [])
  const [occasions, setOccasions] = useState(item?.occasions ?? [])
  const [color, setColor] = useState(item?.color ?? '')
  const [description, setDescription] = useState(item?.description ?? '')
  const [imagePrompt, setImagePrompt] = useState(item?.image_prompt ?? '')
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
    await updateItem(id, {
      category,
      formality,
      season,
      extras,
      occasions,
      color,
      description,
      image_prompt: imagePrompt,
    })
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
            type="text"
            className="input"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            placeholder="e.g. navy blue"
          />
        </div>

        <div className="field">
          <label className="field__label">Description</label>
          <input
            type="text"
            className="input"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. cotton t-shirt"
          />
        </div>

        <div className="field">
          <label className="field__label">Image Generation Prompt</label>
          <textarea
            className="textarea-prompt"
            value={imagePrompt}
            onChange={(e) => setImagePrompt(e.target.value)}
            placeholder="E-commerce flat-lay prompt template"
          />
        </div>

        <div className="field">
          <label className="field__label">Formality · pick any</label>
          <div className="optionrow">
            {FORMALITY.map((f) => (
              <button
                key={f}
                className={'option' + (formality.includes(f) ? ' option--active' : '')}
                onClick={() => setFormality((prev) => toggleTag(prev, f))}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label className="field__label">Season · pick any</label>
          <div className="optionrow">
            {SEASON.map((s) => (
              <button
                key={s}
                className={'option' + (season.includes(s) ? ' option--active' : '')}
                onClick={() => setSeason((prev) => toggleTag(prev, s))}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label className="field__label">Extras · pick any</label>
          <div className="optionrow">
            {EXTRAS.map((e) => (
              <button
                key={e}
                className={'option' + (extras.includes(e) ? ' option--active' : '')}
                onClick={() => setExtras((prev) => toggleTag(prev, e))}
              >
                {e}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label className="field__label">Occasion · pick any</label>
          <div className="optionrow">
            {OUTFIT_TAGS.map((o) => (
              <button
                key={o}
                className={'option' + (occasions.includes(o) ? ' option--active' : '')}
                onClick={() => setOccasions((prev) => toggleTag(prev, o))}
              >
                {o}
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
