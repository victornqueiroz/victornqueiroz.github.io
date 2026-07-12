import { SEASON_FILTERS } from '../data/constants'
import { Sprout, Sun, Leaf, Snowflake } from './Icons'

const ICON = { sprout: Sprout, sun: Sun, leaf: Leaf, snowflake: Snowflake }

// Playful, colorful season filter used on Closet and Outfits. `value` is the
// active season key (or null = show all); tapping the active chip clears it.
export default function SeasonChips({ value, onChange }) {
  return (
    <div className="season-row">
      {SEASON_FILTERS.map((s) => {
        const Icon = ICON[s.icon]
        const active = value === s.key
        return (
          <button
            key={s.key}
            className={'chip chip--season' + (active ? ' chip--season-active' : '')}
            style={active ? { background: s.color, borderColor: s.color, color: '#fff' } : { color: s.color }}
            onClick={() => onChange(active ? null : s.key)}
          >
            <Icon width={16} height={16} />
            {s.label}
          </button>
        )
      })}
    </div>
  )
}
