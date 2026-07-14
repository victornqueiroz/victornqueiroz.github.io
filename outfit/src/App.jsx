import { Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import { useData } from './data/DataContext'
import { useBuild } from './build/BuildContext'
import Outfits from './screens/Outfits'
import Closet from './screens/Closet'
import Laundry from './screens/Laundry'
import AddItem from './screens/AddItem'
import ItemDetail from './screens/ItemDetail'
import ItemOutfits from './screens/ItemOutfits'
import EditItem from './screens/EditItem'
import Build from './screens/Build'
import SlotPicker from './screens/SlotPicker'
import OutfitDetail from './screens/OutfitDetail'
import TabBar from './components/TabBar'
import { Plus } from './components/Icons'

// The FAB is contextual: on the two top-level tabs it starts the primary action
// (new outfit / add item). Everywhere else there's no FAB.
const FAB_ACTION = {
  '/': { to: '/build', label: 'New outfit' },
  '/closet': { to: '/add-item', label: 'Add item' },
}

export default function App() {
  const { ready } = useData()
  const { startNew } = useBuild()
  const location = useLocation()
  const navigate = useNavigate()

  const topLevel = ['/', '/closet', '/laundry'].includes(location.pathname)
  const fab = FAB_ACTION[location.pathname]

  function onFab() {
    // Starting an outfit from the FAB always begins a fresh, empty build.
    if (fab.to === '/build') startNew()
    navigate(fab.to)
  }

  return (
    <div className="device">
      <div className="device__body">
        {!ready ? (
          <div className="boot">
            <div className="boot__logo" />
          </div>
        ) : (
          <Routes>
            <Route path="/" element={<Outfits />} />
            <Route path="/closet" element={<Closet />} />
            <Route path="/laundry" element={<Laundry />} />
            <Route path="/add-item" element={<AddItem />} />
            <Route path="/item/:id" element={<ItemDetail />} />
            <Route path="/item/:id/outfits" element={<ItemOutfits />} />
            <Route path="/item/:id/edit" element={<EditItem />} />
            <Route path="/build" element={<Build />} />
            <Route path="/build/pick/:slot" element={<SlotPicker />} />
            <Route path="/outfit/:id" element={<OutfitDetail />} />
          </Routes>
        )}
      </div>

      {ready && fab && (
        <button className="fab" aria-label={fab.label} onClick={onFab}>
          <Plus />
        </button>
      )}
      {ready && topLevel && <TabBar />}
    </div>
  )
}
