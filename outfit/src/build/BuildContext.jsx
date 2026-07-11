import { createContext, useContext, useState, useCallback } from 'react'

// Holds the in-progress outfit while the user moves across the builder screens
// (/build -> /build/pick/:slot). Keyed by slot -> itemId. `editingId` is set
// when we're editing an existing outfit's pieces rather than creating one.
const BuildContext = createContext(null)

export function BuildProvider({ children }) {
  const [selection, setSelection] = useState({})
  const [editingId, setEditingId] = useState(null)

  const setSlot = useCallback((slot, itemId) => {
    setSelection((prev) => ({ ...prev, [slot]: itemId }))
  }, [])

  const clearSlot = useCallback((slot) => {
    setSelection((prev) => {
      const next = { ...prev }
      delete next[slot]
      return next
    })
  }, [])

  const reset = useCallback(() => {
    setSelection({})
    setEditingId(null)
  }, [])

  // Start a fresh build, optionally seeded with one item (from "Add to outfit").
  const startNew = useCallback((seed) => {
    setSelection(seed || {})
    setEditingId(null)
  }, [])

  // Load an existing outfit's pieces for editing.
  const loadForEdit = useCallback((outfitId, slotMap) => {
    setSelection(slotMap)
    setEditingId(outfitId)
  }, [])

  return (
    <BuildContext.Provider
      value={{ selection, editingId, setSlot, clearSlot, reset, startNew, loadForEdit }}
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
