import { createContext, useContext, useCallback, useEffect, useRef, useState } from 'react'
import * as db from './db'

const DataContext = createContext(null)

export function DataProvider({ children }) {
  const [items, setItems] = useState([])
  const [outfits, setOutfits] = useState([])
  const [photoUrls, setPhotoUrls] = useState({})
  const [ready, setReady] = useState(false)
  const urlsRef = useRef({})

  const refreshPhotos = useCallback(async () => {
    const next = await db.loadPhotoUrls()
    // Revoke the previous batch of object URLs before swapping.
    for (const url of Object.values(urlsRef.current)) URL.revokeObjectURL(url)
    urlsRef.current = next
    setPhotoUrls(next)
  }, [])

  const refresh = useCallback(async () => {
    const [nextItems, nextOutfits] = await Promise.all([db.getItems(), db.getOutfits()])
    setItems(nextItems)
    setOutfits(nextOutfits)
  }, [])

  useEffect(() => {
    let alive = true
    ;(async () => {
      await Promise.all([refresh(), refreshPhotos()])
      if (alive) setReady(true)
    })()
    return () => {
      alive = false
      for (const url of Object.values(urlsRef.current)) URL.revokeObjectURL(url)
    }
  }, [refresh, refreshPhotos])

  // --- mutations: run the db op, then re-sync state -----------------------

  const addItem = useCallback(
    async (fields, file) => {
      const item = await db.addItem(fields, file)
      await Promise.all([refresh(), file ? refreshPhotos() : Promise.resolve()])
      return item
    },
    [refresh, refreshPhotos],
  )

  const updateItem = useCallback(
    async (id, patch) => {
      await db.updateItem(id, patch)
      await refresh()
    },
    [refresh],
  )

  const deleteItem = useCallback(
    async (id) => {
      await db.deleteItem(id)
      await Promise.all([refresh(), refreshPhotos()])
    },
    [refresh, refreshPhotos],
  )

  const setItemsStatus = useCallback(
    async (ids, status) => {
      await db.setItemsStatus(ids, status)
      await refresh()
    },
    [refresh],
  )

  const createOutfit = useCallback(
    async (itemIds, tags, file) => {
      const outfit = await db.createOutfit(itemIds, tags, file)
      await Promise.all([refresh(), file ? refreshPhotos() : Promise.resolve()])
      return outfit
    },
    [refresh, refreshPhotos],
  )

  const updateOutfit = useCallback(
    async (id, patch, file) => {
      await db.updateOutfit(id, patch, file)
      await Promise.all([refresh(), file ? refreshPhotos() : Promise.resolve()])
    },
    [refresh, refreshPhotos],
  )

  const deleteOutfit = useCallback(
    async (id) => {
      await db.deleteOutfit(id)
      await Promise.all([refresh(), refreshPhotos()])
    },
    [refresh, refreshPhotos],
  )

  const value = {
    ready,
    items,
    outfits,
    photoUrls,
    getItem: (id) => items.find((i) => i.id === id),
    getOutfit: (id) => outfits.find((o) => o.id === id),
    addItem,
    updateItem,
    deleteItem,
    setItemsStatus,
    createOutfit,
    updateOutfit,
    deleteOutfit,
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData must be used within DataProvider')
  return ctx
}
