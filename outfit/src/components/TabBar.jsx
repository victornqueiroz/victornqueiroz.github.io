import { NavLink } from 'react-router-dom'
import { Hanger, Layers } from './Icons'

// Two top-level tabs: Outfits is the home/main tab, Closet is the wardrobe.
// Building an outfit lives inside the Outfits tab, not as its own tab.
const tabs = [
  { to: '/', label: 'Outfits', Icon: Layers, end: true },
  { to: '/closet', label: 'Closet', Icon: Hanger, end: false },
]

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
