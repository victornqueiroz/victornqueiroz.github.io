// Local-first data provider backed by IndexedDB.
//
// This is the ONLY module that knows how data is stored. Every screen talks to
// the app through the DataContext, which calls these functions. To move to
// Supabase later, reimplement this file's exported functions against the
// supabase-js client (same signatures) and nothing else has to change.
// See src/data/README.md.
import { openDB } from 'idb'
import { processImage } from './image'

const DB_NAME = 'closet'
const DB_VERSION = 1

function uid() {
  return (crypto.randomUUID && crypto.randomUUID()) || String(Date.now() + Math.random())
}

function today() {
  return new Date().toISOString().slice(0, 10)
}

const dbPromise = openDB(DB_NAME, DB_VERSION, {
  upgrade(db) {
    if (!db.objectStoreNames.contains('items')) db.createObjectStore('items', { keyPath: 'id' })
    if (!db.objectStoreNames.contains('outfits')) db.createObjectStore('outfits', { keyPath: 'id' })
    if (!db.objectStoreNames.contains('photos')) db.createObjectStore('photos', { keyPath: 'id' })
  },
})

// --- photos -------------------------------------------------------------

// Stores a normalized JPEG blob and returns its id (the "photo_url" analog).
async function storePhoto(file) {
  if (!file) return null
  const blob = await processImage(file)
  const id = uid()
  const db = await dbPromise
  await db.put('photos', { id, blob })
  return id
}

async function deletePhoto(id) {
  if (!id) return
  const db = await dbPromise
  await db.delete('photos', id)
}

// Returns { id -> objectURL } for every stored photo. The caller owns the URLs
// and should revoke them when replacing the map.
export async function loadPhotoUrls() {
  const db = await dbPromise
  const all = await db.getAll('photos')
  const map = {}
  for (const p of all) map[p.id] = URL.createObjectURL(p.blob)
  return map
}

// --- items --------------------------------------------------------------

export async function getItems() {
  const db = await dbPromise
  const all = await db.getAll('items')
  return all.sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
}

export async function addItem(fields, file) {
  const photo_id = await storePhoto(file)
  const item = {
    id: uid(),
    category: fields.category,
    color: fields.color || '',
    formality: fields.formality || 'casual',
    season: fields.season || 'all season',
    status: 'clean',
    wear_count: 0,
    last_worn: null,
    photo_id,
    created_at: new Date().toISOString(),
  }
  const db = await dbPromise
  await db.put('items', item)
  return item
}

export async function updateItem(id, patch) {
  const db = await dbPromise
  const item = await db.get('items', id)
  if (!item) return null
  const next = { ...item, ...patch }
  await db.put('items', next)
  return next
}

export async function deleteItem(id) {
  const db = await dbPromise
  const item = await db.get('items', id)
  if (item?.photo_id) await deletePhoto(item.photo_id)
  await db.delete('items', id)
  // Drop the reference from any outfit (join-table cascade analog).
  const outfits = await db.getAll('outfits')
  for (const o of outfits) {
    if (o.item_ids?.includes(id)) {
      await db.put('outfits', { ...o, item_ids: o.item_ids.filter((x) => x !== id) })
    }
  }
}

// --- outfits ------------------------------------------------------------

export async function getOutfits() {
  const db = await dbPromise
  const all = await db.getAll('outfits')
  return all.sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
}

export async function createOutfit(name, itemIds, file) {
  const photo_id = await storePhoto(file)
  const outfit = {
    id: uid(),
    name: name?.trim() || 'Untitled look',
    item_ids: itemIds,
    photo_id,
    wear_count: 0,
    last_worn: null,
    created_at: new Date().toISOString(),
  }
  const db = await dbPromise
  await db.put('outfits', outfit)
  return outfit
}

export async function deleteOutfit(id) {
  const db = await dbPromise
  const outfit = await db.get('outfits', id)
  if (outfit?.photo_id) await deletePhoto(outfit.photo_id)
  await db.delete('outfits', id)
}

// "Wore it today": bump the outfit + every linked item, and mark items dirty.
export async function wearOutfit(id) {
  const db = await dbPromise
  const outfit = await db.get('outfits', id)
  if (!outfit) return
  const d = today()
  await db.put('outfits', {
    ...outfit,
    wear_count: outfit.wear_count + 1,
    last_worn: d,
  })
  for (const itemId of outfit.item_ids || []) {
    const item = await db.get('items', itemId)
    if (!item) continue
    await db.put('items', {
      ...item,
      wear_count: item.wear_count + 1,
      last_worn: d,
      status: 'dirty',
    })
  }
}
