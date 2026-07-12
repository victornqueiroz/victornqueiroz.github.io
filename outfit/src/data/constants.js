export const CATEGORIES = [
  { key: 'top', label: 'Tops' },
  { key: 'bottom', label: 'Bottoms' },
  { key: 'outerwear', label: 'Outerwear' },
  { key: 'shoes', label: 'Shoes' },
  { key: 'accessory', label: 'Accessories' },
]

export const CATEGORY_LABEL = Object.fromEntries(CATEGORIES.map((c) => [c.key, c.label]))
// Singular form for detail titles ("Top" vs the "Tops" row heading).
export const CATEGORY_SINGULAR = {
  top: 'Top',
  bottom: 'Bottom',
  outerwear: 'Outerwear',
  shoes: 'Shoes',
  accessory: 'Accessory',
}

// Tags are multi-select (an item can be several at once). No color tag.
export const FORMALITY = ['casual', 'smart', 'formal']
export const SEASON = ['spring', 'summer', 'autumn', 'winter']

// Top-of-Closet season filter. No "all" chip — when nothing is selected
// (filter is null) every item shows.
export const SEASON_FILTERS = [
  { key: 'spring', label: 'Spring' },
  { key: 'summer', label: 'Summer' },
  { key: 'autumn', label: 'Autumn' },
  { key: 'winter', label: 'Winter' },
]

// With no active filter every item shows; an item with no season tags counts
// as all-season (shows under every filter).
export function matchesSeason(item, filter) {
  if (!filter) return true
  const seasons = item.season || []
  return seasons.length === 0 || seasons.includes(filter)
}

// Toggle a value in a tag array (used by the add/edit multi-selects).
export function toggleTag(list, value) {
  const arr = list || []
  return arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value]
}

// Outfit builder slots — all optional now. Slot order drives display order.
export const SLOTS = [
  { key: 'top', label: 'Top', category: 'top' },
  { key: 'bottom', label: 'Bottom', category: 'bottom' },
  { key: 'shoes', label: 'Shoes', category: 'shoes' },
  { key: 'outerwear', label: 'Outerwear', category: 'outerwear' },
  { key: 'accessory', label: 'Accessory', category: 'accessory' },
]
