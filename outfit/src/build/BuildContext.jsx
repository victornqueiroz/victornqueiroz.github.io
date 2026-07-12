import { createContext, useContext, useState, useCallback } from 'react'

// Holds the in-progress outfit while the user moves across the builder screens.
// `slots` is the map of the five standard slots (category -> itemId). `extras`
// is an ordered list of additional item ids of ANY type, so a look can have
// two tops, several accessories, etc. `editingId` is set when editing an
// existing outfit's pieces rather than creating a new one.
const BuildContext = createContext(null)

export function BuildProvider({ children }) {
  const [slots, setSlots] = useState({})
  const [extras, setExtras] = useState([])
  const [tags, setTags] = useState([])
  const [editingId, setEditingId] = useState(null)

  const setSlot = useCallback((slot, itemId) => {
    setSlots((prev) => ({ ...prev, [slot]: itemId }))
  }, [])

  const clearSlot = useCallback((slot) => {
    setSlots((prev) => {
      const next = { ...prev }
      delete next[slot]
      return next
    })
  }, [])

  const addExtra = useCallback((itemId) => {
    setExtras((prev) => [...prev, itemId])
  }, [])

  const removeExtra = useCallback((index) => {
    setExtras((prev) => prev.filter((_, i) => i !== index))
  }, [])

  const reset = useCallback(() => {
    setSlots({})
    setExtras([])
    setTags([])
    setEditingId(null)
  }, [])

  // Start a fresh build, optionally seeded with slot items (from "Add to outfit").
  const startNew = useCallback((seedSlots) => {
    setSlots(seedSlots || {})
    setExtras([])
    setTags([])
    setEditingId(null)
  }, [])

  // Load an existing outfit's pieces for editing.
  const loadForEdit = useCallback((outfitId, { slots: s, extras: e, tags: t }) => {
    setSlots(s || {})
    setExtras(e || [])
    setTags(t || [])
    setEditingId(outfitId)
  }, [])

  return (
    <BuildContext.Provider
      value={{
        slots,
        extras,
        tags,
        editingId,
        setSlot,
        clearSlot,
        addExtra,
        removeExtra,
        setTags,
        reset,
        startNew,
        loadForEdit,
      }}
    >
      {children}
    </BuildContext.Provider>
  )
}

export function useBuild() {
  const ctx = useContext(BuildContext)
  if (!ctx) throw new Error('useBuild must be used within BuildProvider')
  return ctx
}
