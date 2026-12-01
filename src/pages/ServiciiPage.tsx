import { FinalCta } from '../components/sections/FinalCta'
import { Services } from '../components/sections/Services'
import { usePageTitle } from '../hooks/usePageTitle'

export function ServiciiPage() {
  usePageTitle('Servicii')

  return (
    <div className="pt-28 sm:pt-32 lg:pt-36">
      <Services />
      <FinalCta />
    </div>
  )
}
