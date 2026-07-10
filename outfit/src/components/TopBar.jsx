import { useNavigate } from 'react-router-dom'
import { Back } from './Icons'

// Sub-screen top bar: back arrow (not a close X) + title, reinforcing the
// pushed-stack navigation model. `right` renders an optional trailing action.
export default function TopBar({ title, right, onBack }) {
  const navigate = useNavigate()
  return (
    <div className="topbar">
      <button
        className="iconbtn"
        aria-label="Back"
        onClick={() => (onBack ? onBack() : navigate(-1))}
      >
        <Back />
      </button>
      <span className="topbar__title">{title}</span>
      <span className="topbar__spacer" />
      {right}
    </div>
  )
}
