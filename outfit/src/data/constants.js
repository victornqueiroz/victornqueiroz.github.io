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

export const FORMALITY = ['casual', 'smart', 'formal']

// Item season plus the "all season" catch-all used as the default.
export const SEASON = ['all season', 'spring', 'summer', 'autumn', 'winter']

// Top-of-Closet season filter.
export const SEASON_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'spring', label: 'Spring' },
  { key: 'summer', label: 'Summer' },
  { key: 'autumn', label: 'Autumn' },
  { key: 'winter', label: 'Winter' },
]

// An item shows under a season filter if it's tagged "all season" or matches.
export function matchesSeason(item, filter) {
  return filter === 'all' || item.season === 'all season' || item.season === filter
}

// Outfit builder slots — all optional now. Slot order drives display order.
export const SLOTS = [
  { key: 'top', label: 'Top', category: 'top' },
  { key: 'bottom', label: 'Bottom', category: 'bottom' },
  { key: 'shoes', label: 'Shoes', category: 'shoes' },
  { key: 'outerwear', label: 'Outerwear', category: 'outerwear' },
  { key: 'accessory', label: 'Accessory', category: 'accessory' },
]
