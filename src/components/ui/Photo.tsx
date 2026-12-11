import Image from 'next/image'
import { cx } from '@/lib/cx'

export type PhotoAspect = '4/3' | '16/10' | '1/1'
export type PhotoRadius = '16' | '18' | '20' | '22' | '28' | '32' | '36' | 'full' | 'blob'
export type PhotoTone = 'yellow' | 'blue' | 'pink' | 'green' | 'purple'

const aspects: Record<PhotoAspect, string> = {
  '4/3': 'aspect-[4/3]',
  '16/10': 'aspect-[16/10]',
  '1/1': 'aspect-square',
}

const radii: Record<PhotoRadius, string> = {
  '16': 'rounded-[16px]',
  '18': 'rounded-[18px]',
  '20': 'rounded-[20px]',
  '22': 'rounded-[22px]',
  '28': 'rounded-card',
  '32': 'rounded-[32px]',
  '36': 'rounded-panel',
  full: 'rounded-full',
  blob: 'blob',
}

const tones: Record<PhotoTone, string> = {
  yellow: '',
  blue: 'ph-blue',
  pink: 'ph-pink',
  green: 'ph-green',
  purple: 'ph-purple',
}

interface PhotoBaseProps {
  aspect?: PhotoAspect
  radius?: PhotoRadius
  tone?: PhotoTone
  className?: string
}

/** No image yet: the striped placeholder shows the shot description. */
interface PlaceholderPhotoProps extends PhotoBaseProps {
  src?: undefined
  caption: string
}

/** A real image: `alt` and `sizes` are required. Local `/images/*` paths only. */
interface ImagePhotoProps extends PhotoBaseProps {
  src: string
  alt: string
  sizes: string
  priority?: boolean
  /** The shot description, for editors; not rendered once there is an image. */
  caption?: string
}

export type PhotoProps = PlaceholderPhotoProps | ImagePhotoProps

export function Photo(props: PhotoProps) {
  const { aspect = '4/3', radius = '20', tone = 'yellow', className } = props

  if (props.src === undefined) {
    return <div className={cx('ph', tones[tone], aspects[aspect], radii[radius], className)}>{props.caption}</div>
  }

  return (
    <div className={cx('relative overflow-hidden', aspects[aspect], radii[radius], className)}>
      <Image
        src={props.src}
        alt={props.alt}
        sizes={props.sizes}
        priority={props.priority}
        fill
        className="object-cover"
      />
    </div>
  )
}
