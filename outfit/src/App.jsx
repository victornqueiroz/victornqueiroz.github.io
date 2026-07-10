import { Routes, Route } from 'react-router-dom'
import { useData } from './data/DataContext'
import Closet from './screens/Closet'
import AddItem from './screens/AddItem'
import ItemDetail from './screens/ItemDetail'
import Build from './screens/Build'
import SlotPicker from './screens/SlotPicker'
import NameOutfit from './screens/NameOutfit'
import Outfits from './screens/Outfits'
import OutfitDetail from './screens/OutfitDetail'

export default function App() {
  const { ready } = useData()

  if (!ready) {
    return (
      <div className="boot">
        <div className="boot__logo" />
      </div>
    )
  }

  return (
    <Routes>
      <Route path="/" element={<Closet />} />
      <Route path="/add-item" element={<AddItem />} />
      <Route path="/item/:id" element={<ItemDetail />} />
      <Route path="/build" element={<Build />} />
      <Route path="/build/pick/:slot" element={<SlotPicker />} />
      <Route path="/build/name" element={<NameOutfit />} />
      <Route path="/outfits" element={<Outfits />} />
      <Route path="/outfit/:id" element={<OutfitDetail />} />
    </Routes>
  )
}
