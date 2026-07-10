import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useData } from '../data/DataContext'
import { CATEGORIES, FORMALITY, SEASON } from '../data/constants'
import TopBar from '../components/TopBar'
import { Camera, Check } from '../components/Icons'
import { processImage } from '../data/image'

// Multi-step add flow: photo -> category -> details, all on one route with
// a stepper. Keeps navigation simple while preserving the spec's stepped feel.
export default function AddItem() {
  const { addItem } = useData()
  const navigate = useNavigate()
  const fileRef = useRef(null)

  const [step, setStep] = useState(0)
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
      // Reuse the same normalize path we store with, so the preview matches
      // exactly what gets saved (and confirms HEIC decoded correctly).
      const jpeg = await processImage(f)
      setPreview((old) => {
        if (old) URL.revokeObjectURL(old)
        return URL.createObjectURL(jpeg)
      })
    } catch (err) {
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
      navigate('/')
    } catch (err) {
      alert('Could not save. ' + err.message)
      setSaving(false)
    }
  }

  return (
    <div className="screen">
      <TopBar title="Add item" />
      <div className="steps">
        {[0, 1, 2].map((i) => (
          <span key={i} className={'step-dot' + (i <= step ? ' step-dot--on' : '')} />
        ))}
      </div>

      <div className="content">
        {step === 0 && (
          <>
            <button className="photopick" onClick={() => fileRef.current?.click()}>
              {preview ? (
                <img src={preview} alt="preview" />
              ) : (
                <div>
                  <Camera width={40} height={40} />
                  <div className="photopick__hint">Add a photo</div>
                  <div className="photopick__sub">Camera or library · HEIC welcome</div>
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
              capture="environment"
              hidden
              onChange={onPick}
            />
            <p className="empty__sub" style={{ textAlign: 'center', marginTop: 12 }}>
              A photo is optional — you can skip and add one later.
            </p>
          </>
        )}

        {step === 1 && (
          <>
            <div className="section-label" style={{ marginTop: 4 }}>
              Category
            </div>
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
          </>
        )}

        {step === 2 && (
          <>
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
          </>
        )}
      </div>

      <div className="actionbar">
        {step > 0 && (
          <button className="btn btn--ghost" onClick={() => setStep(step - 1)}>
            Back
          </button>
        )}
        {step < 2 ? (
          <button className="btn btn--primary" disabled={decoding} onClick={() => setStep(step + 1)}>
            Continue
          </button>
        ) : (
          <button className="btn btn--primary" disabled={saving} onClick={save}>
            <Check width={20} height={20} />
            {saving ? 'Saving…' : 'Save item'}
          </button>
        )}
      </div>
    </div>
  )
}
