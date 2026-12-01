import { FinalCta } from '../components/sections/FinalCta'
import { Gallery } from '../components/sections/Gallery'
import { usePageTitle } from '../hooks/usePageTitle'

export function GaleriePage() {
  usePageTitle('Galerie')

  return (
    <div className="pt-28 sm:pt-32 lg:pt-36">
      <Gallery />
      <FinalCta />
    </div>
  )
}
