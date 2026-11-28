import { Atmosfera } from '../components/sections/Atmosfera'
import { BrandStatement } from '../components/sections/BrandStatement'
import { FinalCta } from '../components/sections/FinalCta'
import { GoogleRating } from '../components/sections/GoogleRating'
import { Hero } from '../components/sections/Hero'
import { PhoneReels } from '../components/sections/PhoneReels'
import { PriceMenu } from '../components/sections/PriceMenu'

export function HomePage() {
  return (
    <>
      <Hero />
      <BrandStatement />
      <Atmosfera />
      <PhoneReels />
      <PriceMenu />
      <GoogleRating />
      <FinalCta />
    </>
  )
}
