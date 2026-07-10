export const CATEGORIES = [
  { key: 'top', label: 'Top' },
  { key: 'bottom', label: 'Bottom' },
  { key: 'outerwear', label: 'Outerwear' },
  { key: 'shoes', label: 'Shoes' },
  { key: 'accessory', label: 'Accessory' },
]

export const CATEGORY_LABEL = Object.fromEntries(CATEGORIES.map((c) => [c.key, c.label]))

export const FORMALITY = ['casual', 'smart', 'formal']
export const SEASON = ['all season', 'warm', 'cold']

// Outfit builder slots. Top / Bottom / Shoes are required; the rest optional.
export const SLOTS = [
  { key: 'top', label: 'Top', category: 'top', required: true },
  { key: 'bottom', label: 'Bottom', category: 'bottom', required: true },
  { key: 'shoes', label: 'Shoes', category: 'shoes', required: true },
  { key: 'outerwear', label: 'Outerwear', category: 'outerwear', required: false },
  { key: 'accessory', label: 'Accessory', category: 'accessory', required: false },
]
