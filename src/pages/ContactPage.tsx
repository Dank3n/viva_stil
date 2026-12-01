import { Contact } from '../components/sections/Contact'
import { FinalCta } from '../components/sections/FinalCta'
import { usePageTitle } from '../hooks/usePageTitle'

export function ContactPage() {
  usePageTitle('Contact')

  return (
    <div className="pt-28 sm:pt-32 lg:pt-36">
      <Contact />
      <FinalCta />
    </div>
  )
}
