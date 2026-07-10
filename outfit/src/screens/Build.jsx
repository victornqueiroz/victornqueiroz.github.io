import { useNavigate } from 'react-router-dom'
import { useData } from '../data/DataContext'
import { useBuild } from '../build/BuildContext'
import { SLOTS, CATEGORY_LABEL } from '../data/constants'
import TabBar from '../components/TabBar'
import { Chevron, Hanger, Check } from '../components/Icons'

export default function Build() {
  const navigate = useNavigate()
  const { getItem, photoUrls } = useData()
  const { selection, reset } = useBuild()

  const requiredFilled = SLOTS.filter((s) => s.required).every((s) => selection[s.key])

  return (
    <div className="screen screen--tabbed">
      <div className="topbar">
        <span className="topbar__big">Build a look</span>
      </div>

      <div className="content" style={{ paddingBottom: 160 }}>
        <p className="empty__sub" style={{ margin: '0 2px 16px' }}>
          Fill the required slots, then name your outfit. Only clean items show up.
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
              {item ? (
                url ? (
                  <img className="slot__thumb" src={url} alt="" />
                ) : (
                  <div className="slot__thumb slot__thumb--ph">
                    <Hanger width={24} height={24} />
                  </div>
                )
              ) : (
                <div className="slot__thumb slot__thumb--ph">+</div>
              )}
              <div className="slot__text">
                <div className="slot__name">
                  {slot.label}
                  {slot.required ? '' : '  ·  optional'}
                </div>
                {item ? (
                  <div className="slot__val">
                    {[item.color, item.formality].filter(Boolean).join(' · ') ||
                      CATEGORY_LABEL[item.category]}
                  </div>
                ) : slot.required ? (
                  <div className="slot__req">Required</div>
                ) : (
                  <div className="slot__val">Tap to add</div>
                )}
              </div>
              <Chevron className="slot__chevron" width={20} height={20} />
            </button>
          )
        })}

        <button
          className="btn btn--ghost"
          style={{ marginTop: 8 }}
          onClick={reset}
          disabled={Object.keys(selection).length === 0}
        >
          Clear all
        </button>
      </div>

      <div className="actionbar" style={{ position: 'fixed', left: 0, right: 0, bottom: 'var(--tab-h)' }}>
        <button
          className="btn btn--primary"
          disabled={!requiredFilled}
          onClick={() => navigate('/build/name')}
        >
          <Check width={20} height={20} />
          {requiredFilled ? 'Name this look' : 'Add Top, Bottom & Shoes'}
        </button>
      </div>

      <TabBar />
    </div>
  )
}
