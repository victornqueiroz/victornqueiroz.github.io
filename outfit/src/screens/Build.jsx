import { useNavigate } from 'react-router-dom'
import { useData } from '../data/DataContext'
import { useBuild } from '../build/BuildContext'
import { SLOTS, CATEGORY_SINGULAR } from '../data/constants'
import TopBar from '../components/TopBar'
import { Chevron, Hanger, Check } from '../components/Icons'

// Reached from the Outfits tab. Every slot is optional; you just need at least
// one piece before naming the look.
export default function Build() {
  const navigate = useNavigate()
  const { getItem, photoUrls } = useData()
  const { selection, reset } = useBuild()

  const chosen = Object.keys(selection).length

  return (
    <div className="screen">
      <TopBar
        title="Build a look"
        onBack={() => navigate('/')}
        right={
          chosen > 0 ? (
            <button className="chip" onClick={reset}>
              Clear
            </button>
          ) : null
        }
      />

      <div className="content" style={{ paddingBottom: 24 }}>
        <p className="empty__sub" style={{ margin: '4px 2px 16px' }}>
          Tap a slot to add a piece. Add as many or as few as you like.
        </p>

        {SLOTS.map((slot) => {
          const item = selection[slot.key] ? getItem(selection[slot.key]) : null
          const url = item?.photo_id ? photoUrls[item.photo_id] : null
          return (
            <button
              key={slot.key}
              className="slot"
              onClick={() => navigate(`/build/pick/${slot.key}`)}
            >
              {item && url ? (
                <img className="slot__thumb" src={url} alt="" />
              ) : (
                <div className="slot__thumb slot__thumb--ph">{item ? <Hanger width={24} height={24} /> : '+'}</div>
              )}
              <div className="slot__text">
                <div className="slot__name">{slot.label}</div>
                <div className="slot__val">
                  {item
                    ? [item.color, item.formality].filter(Boolean).join(' · ') ||
                      CATEGORY_SINGULAR[item.category]
                    : 'Tap to add'}
                </div>
              </div>
              <Chevron className="slot__chevron" width={20} height={20} />
            </button>
          )
        })}
      </div>

      <div className="actionbar">
        <button
          className="btn btn--primary"
          disabled={chosen === 0}
          onClick={() => navigate('/build/name')}
        >
          <Check width={20} height={20} />
          {chosen === 0 ? 'Add at least one piece' : 'Name this look'}
        </button>
      </div>
    </div>
  )
}
