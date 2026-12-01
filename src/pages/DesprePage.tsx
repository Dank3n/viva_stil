import { About } from '../components/sections/About'
import { ArcWaveGallery } from '../components/sections/ArcWaveGallery'
import { FinalCta } from '../components/sections/FinalCta'
import { usePageTitle } from '../hooks/usePageTitle'

export function DesprePage() {
  usePageTitle('Despre noi')

  return (
    <div className="pt-28 sm:pt-32 lg:pt-36">
      <About />
      <ArcWaveGallery />
      <FinalCta />
    </div>
  )
}
