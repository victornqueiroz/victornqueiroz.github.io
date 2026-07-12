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
// Extra item attributes (weather / fabric).
export const EXTRAS = ['rain', 'lightweight']

// Occasion tags for an outfit (multi-select). Drives the "Hangout #2" labels.
export const OUTFIT_TAGS = ['work', 'date', 'hangout', 'tennis', 'gym']

export function capitalize(s) {
  return s ? s[0].toUpperCase() + s.slice(1) : s
}

// One display label per occasion tag, like "Hangout #2": the tag plus this
// outfit's position (by creation order) among outfits sharing that tag.
// An untagged outfit gets a single "Look #n".
export function outfitLabels(outfit, outfits) {
  const tags = outfit.tags && outfit.tags.length ? outfit.tags : [null]
  return tags.map((tag) => {
    const group = outfits
      .filter((o) => {
        const ot = o.tags && o.tags.length ? o.tags : [null]
        return ot.includes(tag)
      })
      .sort((a, b) => (a.created_at < b.created_at ? -1 : 1))
    const num = group.findIndex((o) => o.id === outfit.id) + 1
    return `${capitalize(tag || 'look')} #${num}`
  })
}

// Season filter chips (used on both Closet and Outfits). No "all" chip — when
// nothing is selected (filter is null) everything shows. Each carries an icon
// key and an accent color for a more playful look.
export const SEASON_FILTERS = [
  { key: 'spring', label: 'Spring', icon: 'sprout', color: '#5b9d6b' },
  { key: 'summer', label: 'Summer', icon: 'sun', color: '#dfa021' },
  { key: 'autumn', label: 'Autumn', icon: 'leaf', color: '#c2703d' },
  { key: 'winter', label: 'Winter', icon: 'snowflake', color: '#5f8fc4' },
]

// With no active filter every item shows; an item with no season tags counts
// as all-season (shows under every filter).
export function matchesSeason(item, filter) {
  if (!filter) return true
  const seasons = item.season || []
  return seasons.length === 0 || seasons.includes(filter)
}

// An outfit suits a season when every one of its pieces could be worn then
// (each item is all-season or tagged with that season).
export function outfitMatchesSeason(items, filter) {
  if (!filter) return true
  if (items.length === 0) return false
  return items.every((it) => matchesSeason(it, filter))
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
