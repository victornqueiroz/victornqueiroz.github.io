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

// Coerce older single-value records into the current multi-tag shape so data
// created before the tags-as-arrays change keeps working.
function normalizeItem(it) {
  const formality = Array.isArray(it.formality)
    ? it.formality
    : it.formality
      ? [it.formality]
      : []
  let season
  if (Array.isArray(it.season)) season = it.season
  else if (!it.season || it.season === 'all season') season = []
  else season = [it.season]
  const extras = Array.isArray(it.extras) ? it.extras : []
  const occasions = Array.isArray(it.occasions) ? it.occasions : []
  const color = it.color || ''
  const description = it.description || ''
  const image_prompt = it.image_prompt || ''
  return { ...it, formality, season, extras, occasions, color, description, image_prompt }
}

export async function getItems() {
  const db = await dbPromise
  const all = await db.getAll('items')
  return all.map(normalizeItem).sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
}

export async function addItem(fields, file) {
  const photo_id = await storePhoto(file)
  const item = {
    id: uid(),
    category: fields.category,
    formality: fields.formality || [],
    season: fields.season || [],
    extras: fields.extras || [],
    occasions: fields.occasions || [],
    color: fields.color || '',
    description: fields.description || '',
    image_prompt: fields.image_prompt || '',
    status: 'clean',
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

// Set the same status on many items in one transaction (used to return a
// batch of laundry items to the closet).
export async function setItemsStatus(ids, status) {
  const db = await dbPromise
  const tx = db.transaction('items', 'readwrite')
  for (const id of ids) {
    const item = await tx.store.get(id)
    if (item) await tx.store.put({ ...item, status })
  }
  await tx.done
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

// Coerce older single-value `tag` into the current multi-tag `tags` array.
function normalizeOutfit(o) {
  const tags = Array.isArray(o.tags) ? o.tags : o.tag ? [o.tag] : []
  return { ...o, tags }
}

export async function getOutfits() {
  const db = await dbPromise
  const all = await db.getAll('outfits')
  return all.map(normalizeOutfit).sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
}

// Outfits have no user-entered name and no fit photo — the thumbnail is a
// collage rendered from the linked items. We keep an auto date label for
// display and Supabase's not-null `name` column.
function autoName() {
  return new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export async function createOutfit(itemIds, tags, file) {
  const photo_id = await storePhoto(file)
  const outfit = {
    id: uid(),
    name: autoName(),
    tags: tags || [],
    item_ids: itemIds,
    photo_id,
    created_at: new Date().toISOString(),
  }
  const db = await dbPromise
  await db.put('outfits', outfit)
  return outfit
}

// `file`, when given, replaces the outfit's photo (the old one is discarded).
export async function updateOutfit(id, patch, file) {
  const db = await dbPromise
  const outfit = await db.get('outfits', id)
  if (!outfit) return null
  const next = { ...outfit, ...patch }
  if (file) {
    if (outfit.photo_id) await deletePhoto(outfit.photo_id)
    next.photo_id = await storePhoto(file)
  }
  await db.put('outfits', next)
  return next
}

export async function deleteOutfit(id) {
  const db = await dbPromise
  const outfit = await db.get('outfits', id)
  if (outfit?.photo_id) await deletePhoto(outfit.photo_id)
  await db.delete('outfits', id)
}
