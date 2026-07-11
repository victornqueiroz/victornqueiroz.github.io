import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useData } from '../data/DataContext'
import { CATEGORIES, FORMALITY, SEASON } from '../data/constants'
import TopBar from '../components/TopBar'
import { Camera, Check } from '../components/Icons'
import { processImage } from '../data/image'

// One screen, all fields. Small photo thumbnail + preview at the top.
export default function AddItem() {
  const { addItem } = useData()
  const navigate = useNavigate()
  const fileRef = useRef(null)

  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [decoding, setDecoding] = useState(false)
  const [saving, setSaving] = useState(false)

  const [category, setCategory] = useState('top')
  const [color, setColor] = useState('')
  const [formality, setFormality] = useState('casual')
  const [season, setSeason] = useState('all season')

  async function onPick(e) {
    const f = e.target.files?.[0]
    if (!f) return
    setFile(f)
    setDecoding(true)
    try {
      const jpeg = await processImage(f)
      setPreview((old) => {
        if (old) URL.revokeObjectURL(old)
        return URL.createObjectURL(jpeg)
      })
    } catch {
      alert('Could not read that photo. Try another.')
      setFile(null)
    } finally {
      setDecoding(false)
    }
  }

  async function save() {
    setSaving(true)
    try {
      await addItem({ category, color, formality, season }, file)
      if (preview) URL.revokeObjectURL(preview)
      navigate('/closet')
    } catch (err) {
      alert('Could not save. ' + err.message)
      setSaving(false)
    }
  }

  return (
    <div className="screen">
      <TopBar title="Add item" />

      <div className="content">
        <div className="photorow">
          <button className="photopick photopick--sm" onClick={() => fileRef.current?.click()}>
            {preview ? (
              <img src={preview} alt="preview" />
            ) : (
              <div>
                <Camera width={26} height={26} />
                <div className="photopick__hint">Photo</div>
              </div>
            )}
            {decoding && (
              <div className="photopick__spinner">
                <div className="boot__logo" />
              </div>
            )}
          </button>
          <div className="photorow__text">
            Add a photo — camera or library.
            <br />
            HEIC welcome. Optional.
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*,.heic,.heif"
            capture="environment"
            hidden
            onChange={onPick}
          />
        </div>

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
      </div>

      <div className="actionbar">
        <button className="btn btn--primary" disabled={saving || decoding} onClick={save}>
          <Check width={20} height={20} />
          {saving ? 'Saving…' : 'Save item'}
        </button>
      </div>
    </div>
  )
}
