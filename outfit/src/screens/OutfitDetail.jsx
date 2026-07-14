import { useNavigate, useParams } from 'react-router-dom'
import { useData } from '../data/DataContext'
import { useBuild } from '../build/BuildContext'
import { outfitLabels } from '../data/constants'
import OutfitCollage from '../components/OutfitCollage'
import TopBar from '../components/TopBar'
import { Trash, Pencil } from '../components/Icons'

export default function OutfitDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getOutfit, getItem, photoUrls, outfits, deleteOutfit } = useData()
  const { loadForEdit } = useBuild()

  const outfit = getOutfit(id)

  if (!outfit) {
    return (
      <div className="screen">
        <TopBar title="Outfit" onBack={() => navigate('/')} />
        <div className="empty">
          <div className="empty__title">Outfit not found</div>
        </div>
      </div>
    )
  }

  const items = (outfit.item_ids || []).map((iid) => ({ id: iid, item: getItem(iid) }))

  function editPieces() {
    // Seed the builder with this outfit's pieces. The first of each category
    // fills its standard slot; any additional pieces become extras.
    const slotMap = {}
    const extras = []
    for (const { id: iid, item } of items) {
      if (!item) continue
      if (!slotMap[item.category]) slotMap[item.category] = iid
      else extras.push(iid)
    }
    loadForEdit(id, { slots: slotMap, extras, tags: outfit.tags })
    navigate('/build')
  }

  async function remove() {
    if (!confirm('Delete this outfit? Your items stay in the closet.')) return
    await deleteOutfit(id)
    navigate('/')
  }

  const labels = outfitLabels(outfit, outfits)
  const photoUrl = outfit.photo_id ? photoUrls[outfit.photo_id] : null

  return (
    <div className="screen">
      <TopBar title="Outfit" onBack={() => navigate('/')} />

      <div className="detail-body">
        {photoUrl && <img className="outfit-photo outfit-photo--detail" src={photoUrl} alt="" />}

        {/* The collage is always shown; tapping a piece opens its other outfits. */}
        <OutfitCollage
          outfit={outfit}
          className="collage--detail"
          onItemClick={(it) => navigate(`/item/${it.id}/outfits`)}
        />
        <div className="subtle-note">Tap a piece to see its outfits</div>

        <div className="pill-row">
          {labels.map((label) => (
            <span className="tag" key={label}>
              {label}
            </span>
          ))}
        </div>

        <div className="actions">
          <button className="btn btn--ghost" onClick={editPieces}>
            <Pencil width={20} height={20} />
            Edit pieces
          </button>
          <button className="btn btn--danger" onClick={remove}>
            <Trash width={20} height={20} />
            Delete outfit
          </button>
        </div>
      </div>
    </div>
  )
}
