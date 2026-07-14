import { useData } from '../data/DataContext'
import OutfitCollage from './OutfitCollage'

// Shows the outfit's own photo when it has one, otherwise falls back to the
// item collage. `variant` picks the sizing: 'carousel' (fills the slide) or
// 'detail' (compact centered).
export default function OutfitImage({ outfit, variant = 'carousel' }) {
  const { photoUrls } = useData()
  const url = outfit.photo_id ? photoUrls[outfit.photo_id] : null

  // Square thumbnail inside a `.card`.
  if (variant === 'card') {
    return url ? (
      <img className="card__photo" src={url} alt="" />
    ) : (
      <OutfitCollage outfit={outfit} />
    )
  }

  if (url) {
    return (
      <img
        src={url}
        alt=""
        className={'outfit-photo' + (variant === 'detail' ? ' outfit-photo--detail' : '')}
      />
    )
  }

  return variant === 'detail' ? (
    <OutfitCollage outfit={outfit} className="collage--detail" />
  ) : (
    <OutfitCollage outfit={outfit} column />
  )
}
