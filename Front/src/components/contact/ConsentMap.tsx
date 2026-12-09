import { useState } from 'react'
import { MapPin } from 'lucide-react'

type Props = { title: string; src: string }

/** La carte est un service tiers (OpenStreetMap) : elle ne se charge, et ne reçoit l'adresse IP, qu'après un clic. */
export function ConsentMap({ title, src }: Props) {
  const [loaded, setLoaded] = useState(false)

  if (loaded) {
    return (
      <iframe
        title={title}
        src={src}
        className="h-64 w-full border-0 sm:h-80 lg:h-full lg:min-h-[20rem]"
        referrerPolicy="no-referrer"
        allowFullScreen
      />
    )
  }

  return (
    <div className="flex h-64 w-full flex-col items-center justify-center gap-3 bg-base-200 p-6 text-center sm:h-80 lg:h-full lg:min-h-[20rem]">
      <MapPin className="size-6 text-primary" aria-hidden="true" />
      <p className="max-w-sm text-sm text-base-content/70">
        Cette carte est fournie par OpenStreetMap. Son affichage transmet votre adresse IP à ce service.
      </p>
      <button type="button" className="btn btn-primary btn-sm" onClick={() => setLoaded(true)}>
        Afficher la carte
      </button>
    </div>
  )
}
