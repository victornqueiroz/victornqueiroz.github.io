import { NavLink } from 'react-router-dom'
import { Hanger, Sparkle, Layers } from './Icons'

const tabs = [
  { to: '/', label: 'Closet', Icon: Hanger, end: true },
  { to: '/build', label: 'Build', Icon: Sparkle, end: false },
  { to: '/outfits', label: 'Outfits', Icon: Layers, end: false },
]

// Persistent bottom tab bar shown only on the three top-level screens.
export default function TabBar() {
  return (
    <nav className="tabbar">
      {tabs.map(({ to, label, Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) => 'tab' + (isActive ? ' tab--active' : '')}
        >
          <Icon width={24} height={24} />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
