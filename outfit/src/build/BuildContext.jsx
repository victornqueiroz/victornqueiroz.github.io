import { createContext, useContext, useState, useCallback } from 'react'

// Holds the in-progress outfit while the user moves across the builder screens
// (/build -> /build/pick/:slot -> /build/name). Keyed by slot -> itemId.
const BuildContext = createContext(null)

export function BuildProvider({ children }) {
  const [selection, setSelection] = useState({})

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

  const reset = useCallback(() => setSelection({}), [])

  return (
    <BuildContext.Provider value={{ selection, setSlot, clearSlot, reset }}>
      {children}
    </BuildContext.Provider>
  )
}

export function useBuild() {
  const ctx = useContext(BuildContext)
  if (!ctx) throw new Error('useBuild must be used within BuildProvider')
  return ctx
}
