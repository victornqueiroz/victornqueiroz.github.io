import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useData } from '../data/DataContext'
import { useBuild } from '../build/BuildContext'
import { SLOTS } from '../data/constants'
import TopBar from '../components/TopBar'
import { Camera, Check } from '../components/Icons'
import { processImage } from '../data/image'

export default function NameOutfit() {
  const navigate = useNavigate()
  const { createOutfit } = useData()
  const { selection, reset } = useBuild()
  const fileRef = useRef(null)

  const [name, setName] = useState('')
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [decoding, setDecoding] = useState(false)
  const [saving, setSaving] = useState(false)

  // Ordered list of chosen item ids (slot order), skipping empty slots.
  const itemIds = SLOTS.map((s) => selection[s.key]).filter(Boolean)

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
      alert('Could not read that photo.')
      setFile(null)
    } finally {
      setDecoding(false)
    }
  }

  async function save() {
    if (itemIds.length === 0) {
      navigate('/build')
      return
    }
    setSaving(true)
    try {
      const outfit = await createOutfit(name, itemIds, file)
      if (preview) URL.revokeObjectURL(preview)
      reset()
      navigate(`/outfit/${outfit.id}`, { replace: true })
    } catch (err) {
      alert('Could not save. ' + err.message)
      setSaving(false)
    }
  }

  return (
    <div className="screen">
      <TopBar title="Name your look" />

      <div className="content">
        <div className="field">
          <label className="field__label">Outfit name</label>
          <input
            className="input"
            placeholder="e.g. Friday coffee run"
            value={name}
            autoFocus
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <label className="field__label">Fit photo (optional)</label>
        <button className="photopick" onClick={() => fileRef.current?.click()}>
          {preview ? (
            <img src={preview} alt="fit" />
          ) : (
            <div>
              <Camera width={36} height={36} />
              <div className="photopick__hint">Add a mirror pic</div>
              <div className="photopick__sub">HEIC welcome</div>
            </div>
          )}
          {decoding && (
            <div className="photopick__spinner">
              <div className="boot__logo" />
            </div>
          )}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*,.heic,.heif"
          hidden
          onChange={onPick}
        />
      </div>

      <div className="actionbar">
        <button className="btn btn--primary" disabled={saving || decoding} onClick={save}>
          <Check width={20} height={20} />
          {saving ? 'Saving…' : 'Save outfit'}
        </button>
      </div>
    </div>
  )
}
