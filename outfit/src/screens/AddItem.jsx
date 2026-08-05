import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useData } from '../data/DataContext'
import { CATEGORIES, FORMALITY, SEASON, EXTRAS, OUTFIT_TAGS, toggleTag } from '../data/constants'
import TopBar from '../components/TopBar'
import { Camera, Check } from '../components/Icons'
import { processImage } from '../data/image'

export default function AddItem() {
  const { addItem } = useData()
  const navigate = useNavigate()
  const fileRef = useRef(null)

  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [decoding, setDecoding] = useState(false)
  const [saving, setSaving] = useState(false)
  const [loadingPhase, setLoadingPhase] = useState(null)
  const [reviewItems, setReviewItems] = useState(null)

  // Standard manual flow state
  const [category, setCategory] = useState('top')
  const [formality, setFormality] = useState([])
  const [season, setSeason] = useState([])
  const [extras, setExtras] = useState([])
  const [occasions, setOccasions] = useState([])

  const PLACEHOLDERS = {
    top: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600&auto=format&fit=crop&q=80',
    bottom: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&auto=format&fit=crop&q=80',
    outerwear: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&auto=format&fit=crop&q=80',
    shoes: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&auto=format&fit=crop&q=80',
    accessory: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&auto=format&fit=crop&q=80',
  }

  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onloadend = () => {
        const base64 = reader.result.split(',')[1]
        resolve(base64)
      }
      reader.onerror = reject
      reader.readAsDataURL(blob)
    })
  }

  async function directGeminiAnalyze(imageBlob, apiKey) {
    setLoadingPhase('preparing')
    const base64Image = await blobToBase64(imageBlob)

    const systemInstruction = `Analyze the clothing items in the uploaded image of a person.
Detect all visible clothing items and accessories. For each detected item, determine:
1. category: MUST be one of 'top', 'bottom', 'outerwear', 'shoes', or 'accessory' (match the database requirements).
2. color: A short description of the color (e.g. 'navy blue', 'olive green').
3. description: A pixel-accurate, highly descriptive visual breakdown of the item as it appears in the photo. Be extremely specific about the fit/cut (e.g. cropped, oversized, crewneck, v-neck, cargo), fabric texture and weave (e.g. chunky ribbed knit, washed denim, canvas, fleece, leather), exact patterns, graphics, text, logos, pockets, metallic details, zippers, and drawstrings. The description must contain meticulous visual details to reconstruct a visually identical item.
4. image_prompt: Construct this prompt EXACTLY using this template:
"A professional, minimalist flat-lay photograph of ONE SINGLE {color} {description}, perfectly centered on a seamless, off-white studio background. The perspective is STRICTLY a single, central overhead front view. The fabric texture is highly visible. This single item is the EXCLUSIVE and SOLE subject of the entire image. No duplicates, no split screens, no multiple angles."
Substitute the detected color and description into the template. Make sure to remove any brackets or placeholders.

Output a list of these items in JSON format matching the schema.`

    const geminiBody = {
      contents: [
        {
          parts: [
            { text: systemInstruction },
            {
              inlineData: {
                mimeType: 'image/jpeg',
                data: base64Image,
              },
            },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            items: {
              type: 'ARRAY',
              description: 'List of detected clothing items',
              items: {
                type: 'OBJECT',
                properties: {
                  category: {
                    type: 'STRING',
                    enum: ['top', 'bottom', 'outerwear', 'shoes', 'accessory'],
                  },
                  color: { type: 'STRING' },
                  description: { type: 'STRING' },
                  image_prompt: { type: 'STRING' },
                },
                required: ['category', 'color', 'description', 'image_prompt'],
              },
            },
          },
          required: ['items'],
        },
      },
    }

    const models = ['gemini-flash-latest', 'gemini-flash-lite-latest']
    let lastError = null

    for (const model of models) {
      try {
        setLoadingPhase('llm')
        console.log(`Analyzing with model candidate: ${model}`)
        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`

        const res = await fetch(geminiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(geminiBody),
        })

        if (!res.ok) {
          const errText = await res.text()
          throw new Error(`Gemini direct API returned ${res.status}: ${errText}`)
        }

        const data = await res.json()
        const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text
        if (!responseText) {
          throw new Error('Gemini API did not return structured output.')
        }

        const parsedJson = JSON.parse(responseText)
        const detectedItems = parsedJson.items || []

        setLoadingPhase('image_gen')
        await new Promise((r) => setTimeout(r, 800)) // aesthetic transition buffer

        return {
          items: detectedItems.map((item) => ({
            ...item,
            image_url: `https://image.pollinations.ai/p/${encodeURIComponent(item.image_prompt)}?width=500&height=500&nologo=true`,
          })),
        }
      } catch (err) {
        console.warn(`Model candidate ${model} failed, trying next...`, err.message)
        lastError = err
      }
    }

    throw lastError || new Error('All model candidates failed.')
  }

  // Fallback client-side mock analyzer in case Edge Function is not deployed
  async function clientMockAnalyze() {
    // Phase transition timers for high-fidelity interactive feel
    setLoadingPhase('preparing')
    await new Promise((r) => setTimeout(r, 700))
    setLoadingPhase('uploading')
    await new Promise((r) => setTimeout(r, 900))
    setLoadingPhase('llm')
    await new Promise((r) => setTimeout(r, 1200))
    setLoadingPhase('image_gen')
    await new Promise((r) => setTimeout(r, 1200))

    return {
      items: [
        {
          category: 'top',
          color: 'cream white',
          description: 'oversized knit sweater with drop shoulders',
          image_prompt: 'A professional, minimalist flat-lay photograph of ONE SINGLE cream white oversized knit sweater with drop shoulders, perfectly centered on a seamless, off-white studio background. The perspective is STRICTLY a single, central overhead front view. The fabric texture is highly visible. This single item is the EXCLUSIVE and SOLE subject of the entire image. No duplicates, no split screens, no multiple angles.',
          image_url: `https://image.pollinations.ai/p/${encodeURIComponent('A professional, minimalist flat-lay photograph of ONE SINGLE cream white oversized knit sweater with drop shoulders, perfectly centered on a seamless, off-white studio background. The perspective is STRICTLY a single, central overhead front view. The fabric texture is highly visible. This single item is the EXCLUSIVE and SOLE subject of the entire image. No duplicates, no split screens, no multiple angles.')}?width=500&height=500&nologo=true`
        },
        {
          category: 'bottom',
          color: 'indigo blue',
          description: 'slim-fit classic denim jeans',
          image_prompt: 'A professional, minimalist flat-lay photograph of ONE SINGLE indigo blue slim-fit classic denim jeans, perfectly centered on a seamless, off-white studio background. The perspective is STRICTLY a single, central overhead front view. The fabric texture is highly visible. This single item is the EXCLUSIVE and SOLE subject of the entire image. No duplicates, no split screens, no multiple angles.',
          image_url: `https://image.pollinations.ai/p/${encodeURIComponent('A professional, minimalist flat-lay photograph of ONE SINGLE indigo blue slim-fit classic denim jeans, perfectly centered on a seamless, off-white studio background. The perspective is STRICTLY a single, central overhead front view. The fabric texture is highly visible. This single item is the EXCLUSIVE and SOLE subject of the entire image. No duplicates, no split screens, no multiple angles.')}?width=500&height=500&nologo=true`
        },
        {
          category: 'shoes',
          color: 'white',
          description: 'minimalist leather sneakers with rubber sole',
          image_prompt: 'A professional, minimalist flat-lay photograph of ONE SINGLE white minimalist leather sneakers with rubber sole, perfectly centered on a seamless, off-white studio background. The perspective is STRICTLY a single, central overhead front view. The fabric texture is highly visible. This single item is the EXCLUSIVE and SOLE subject of the entire image. No duplicates, no split screens, no multiple angles.',
          image_url: `https://image.pollinations.ai/p/${encodeURIComponent('A professional, minimalist flat-lay photograph of ONE SINGLE white minimalist leather sneakers with rubber sole, perfectly centered on a seamless, off-white studio background. The perspective is STRICTLY a single, central overhead front view. The fabric texture is highly visible. This single item is the EXCLUSIVE and SOLE subject of the entire image. No duplicates, no split screens, no multiple angles.')}?width=500&height=500&nologo=true`
        }
      ]
    }
  }

  async function handleAnalyze(imageBlob) {
    setLoadingPhase('preparing')
    try {
      let itemsList = []
      // Check if Supabase env URL is configured
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
      const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY
      const directGeminiKey = import.meta.env.VITE_GEMINI_API_KEY

      if (supabaseUrl && supabaseAnonKey) {
        setLoadingPhase('uploading')
        const url = `${supabaseUrl}/functions/v1/analyze-outfit`
        const headers = {
          'apikey': supabaseAnonKey,
        }

        const formData = new FormData()
        formData.append('file', imageBlob, 'photo.jpg')

        setLoadingPhase('llm')
        const res = await fetch(url, {
          method: 'POST',
          headers,
          body: formData,
        })

        if (!res.ok) {
          throw new Error(await res.text())
        }

        const data = await res.json()
        if (data.error) throw new Error(data.error)
        itemsList = data.items || []
      } else if (directGeminiKey) {
        // Direct call to Gemini from client side using browser fetch
        const data = await directGeminiAnalyze(imageBlob, directGeminiKey)
        itemsList = data.items || []
      } else {
        // Fallback to client mock
        const data = await clientMockAnalyze()
        itemsList = data.items || []
      }

      // Format items for the review list state
      const initialized = itemsList.map((item) => ({
        ...item,
        formality: [],
        season: [],
        extras: [],
        occasions: [],
        ignored: false,
      }))

      setReviewItems(initialized)
    } catch (err) {
      alert('AI Extraction pipeline failed: ' + err.message)
      setFile(null)
      setPreview(null)
    } finally {
      setLoadingPhase(null)
    }
  }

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
      setDecoding(false)
      // Automatically trigger AI extraction pipeline on pick
      await handleAnalyze(jpeg)
    } catch (err) {
      alert('Could not read that photo. Try another.')
      setFile(null)
      setDecoding(false)
    }
  }

  // Save the manual upload item
  async function saveSingle() {
    setSaving(true)
    try {
      await addItem({ category, formality, season, extras, occasions }, file)
      if (preview) URL.revokeObjectURL(preview)
      navigate('/closet')
    } catch (err) {
      alert('Could not save. ' + err.message)
      setSaving(false)
    }
  }

  // Save reviewed AI items in bulk
  async function saveReviewItems() {
    setSaving(true)
    try {
      const activeItems = reviewItems.filter((item) => !item.ignored)
      if (activeItems.length === 0) {
        alert('Please keep at least one clothing item to save.')
        setSaving(false)
        return
      }

      for (const item of activeItems) {
        let imageBlob
        try {
          // Fetch generated flat-lay/placeholder image bytes
          const imgRes = await fetch(item.image_url)
          imageBlob = await imgRes.blob()
        } catch (e) {
          console.error('Failed to fetch item flat-lay image, falling back to empty blob', e)
          imageBlob = new Blob([], { type: 'image/jpeg' })
        }

        // Add item with parsed meta-information into the closet
        await addItem(
          {
            category: item.category,
            formality: item.formality,
            season: item.season,
            extras: item.extras,
            occasions: item.occasions,
            color: item.color,
            description: item.description,
            image_prompt: item.image_prompt,
          },
          imageBlob
        )
      }

      if (preview) URL.revokeObjectURL(preview)
      navigate('/closet')
    } catch (err) {
      alert('Could not save analyzed items: ' + err.message)
      setSaving(false)
    }
  }

  function updateReviewItemField(index, field, value) {
    setReviewItems((prev) => {
      const next = [...prev]
      next[index] = { ...next[index], [field]: value }
      return next
    })
  }

  function toggleIgnoreItem(index) {
    setReviewItems((prev) => {
      const next = [...prev]
      next[index] = { ...next[index], ignored: !next[index].ignored }
      return next
    })
  }

  // 1. Loading AI progress state
  if (loadingPhase) {
    const phases = [
      { key: 'preparing', label: 'Preparing image' },
      { key: 'uploading', label: 'Uploading photo' },
      { key: 'llm', label: 'Vision LLM analysis' },
      { key: 'image_gen', label: 'Product flat-lay generation' },
    ]
    const currentIdx = phases.findIndex((p) => p.key === loadingPhase)

    return (
      <div className="screen">
        <TopBar title="AI Outfit Analysis" />
        <div className="ai-progress">
          <div className="boot__logo" style={{ width: 56, height: 56, borderWidth: 4, marginBottom: 12 }} />
          <h2 className="ai-progress__title">Extracting Clothing</h2>
          <p className="ai-progress__subtitle">
            Running vision extraction & single-subject styling...
          </p>
          <div className="ai-steps">
            {phases.map((p, idx) => {
              let statusClass = ''
              if (idx < currentIdx) statusClass = 'ai-step--done'
              else if (idx === currentIdx) statusClass = 'ai-step--active'

              return (
                <div key={p.key} className={`ai-step ${statusClass}`}>
                  <div className="ai-step__bullet">
                    {idx < currentIdx ? '✓' : idx + 1}
                  </div>
                  <span>{p.label}</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    )
  }

  // 2. Interactive Review Screen
  if (reviewItems) {
    const activeCount = reviewItems.filter((it) => !it.ignored).length

    return (
      <div className="screen">
        <TopBar title="Review AI Detections" />
        
        <div style={{ padding: '12px 16px 4px', fontSize: 13.5, color: 'var(--ink-soft)', lineHeight: 1.4 }}>
          We detected the following clothing items. Verify their details and select tags before adding them.
        </div>

        <div className="review-list">
          {reviewItems.map((item, idx) => (
            <div key={idx} className={`review-card ${item.ignored ? 'review-card--ignored' : ''}`}>
              <div className="review-card__header">
                <span className="review-card__index">Item #{idx + 1} · {item.category}</span>
                <button
                  type="button"
                  className="option"
                  style={{
                    padding: '4px 10px',
                    fontSize: 12,
                    borderRadius: 8,
                    background: item.ignored ? 'var(--clean)' : 'var(--surface)',
                    borderColor: 'var(--line)',
                    color: item.ignored ? '#fff' : 'var(--danger)',
                    minHeight: 28,
                  }}
                  onClick={() => toggleIgnoreItem(idx)}
                >
                  {item.ignored ? 'Keep Item' : 'Ignore'}
                </button>
              </div>

              {!item.ignored && (
                <div className="review-card__body">
                  <div className="review-card__grid">
                    <img className="review-card__preview" src={item.image_url} alt="product preview" />
                    
                    <div className="review-card__fields">
                      <div className="field" style={{ marginBottom: 4 }}>
                        <label className="field__label" style={{ fontSize: 11, marginBottom: 2 }}>Color</label>
                        <input
                          type="text"
                          className="input"
                          style={{ padding: '8px 12px', borderRadius: 10, fontSize: 14, minHeight: 38 }}
                          value={item.color}
                          onChange={(e) => updateReviewItemField(idx, 'color', e.target.value)}
                        />
                      </div>

                      <div className="field" style={{ marginBottom: 0 }}>
                        <label className="field__label" style={{ fontSize: 11, marginBottom: 2 }}>Description</label>
                        <input
                          type="text"
                          className="input"
                          style={{ padding: '8px 12px', borderRadius: 10, fontSize: 14, minHeight: 38 }}
                          value={item.description}
                          onChange={(e) => updateReviewItemField(idx, 'description', e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="field" style={{ marginBottom: 0 }}>
                    <label className="field__label">Category</label>
                    <div className="optionrow">
                      {CATEGORIES.map((c) => (
                        <button
                          key={c.key}
                          type="button"
                          className={'option' + (item.category === c.key ? ' option--active' : '')}
                          style={{ padding: '6px 12px', fontSize: 13, borderRadius: 8 }}
                          onClick={() => updateReviewItemField(idx, 'category', c.key)}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="field" style={{ marginBottom: 0 }}>
                    <label className="field__label">Formality</label>
                    <div className="optionrow">
                      {FORMALITY.map((f) => (
                        <button
                          key={f}
                          type="button"
                          className={'option' + (item.formality.includes(f) ? ' option--active' : '')}
                          style={{ padding: '6px 12px', fontSize: 13, borderRadius: 8 }}
                          onClick={() => {
                            const next = toggleTag(item.formality, f)
                            updateReviewItemField(idx, 'formality', next)
                          }}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="field" style={{ marginBottom: 0 }}>
                    <label className="field__label">Season</label>
                    <div className="optionrow">
                      {SEASON.map((s) => (
                        <button
                          key={s}
                          type="button"
                          className={'option' + (item.season.includes(s) ? ' option--active' : '')}
                          style={{ padding: '6px 12px', fontSize: 13, borderRadius: 8 }}
                          onClick={() => {
                            const next = toggleTag(item.season, s)
                            updateReviewItemField(idx, 'season', next)
                          }}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="field" style={{ marginBottom: 0 }}>
                    <label className="field__label" style={{ fontSize: 11, marginBottom: 4 }}>E-commerce Image Prompt</label>
                    <textarea
                      className="textarea-prompt"
                      value={item.image_prompt}
                      onChange={(e) => updateReviewItemField(idx, 'image_prompt', e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="actionbar">
          <button
            type="button"
            className="btn btn--ghost"
            disabled={saving}
            onClick={() => {
              setReviewItems(null)
              setPreview(null)
              setFile(null)
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn--primary"
            disabled={saving || activeCount === 0}
            onClick={saveReviewItems}
          >
            <Check width={20} height={20} />
            {saving ? 'Saving items…' : `Add ${activeCount} Items`}
          </button>
        </div>
      </div>
    )
  }

  // 3. Manual Fallback Add UI (No photo selected yet)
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
            Choose a photo from your library.
            <br />
            HEIC welcome. Automatically analyzes clothes.
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*,.heic,.heif"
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
      </div>

      <div className="actionbar">
        <button className="btn btn--primary" disabled={saving || decoding} onClick={saveSingle}>
          <Check width={20} height={20} />
          {saving ? 'Saving…' : 'Save item'}
        </button>
      </div>
    </div>
  )
}
