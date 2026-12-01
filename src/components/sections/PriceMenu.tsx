import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import {
  serviceCategories,
  servicesByCategory,
  type Service,
  type ServiceCategory,
} from '../../data/services'
import { FadeIn, Stagger, StaggerItem } from '../ui/Motion'
import { SectionHeading } from '../ui/SectionHeading'

/** Cele 4 panouri din lista tipărită a salonului. */
const PANELS: {
  title: string
  categories: ServiceCategory[]
}[] = [
  {
    title: 'Spălat & Tratament',
    categories: ['Spălat', 'Tratament'],
  },
  {
    title: 'Colorare & Permanent',
    categories: ['Colorare', 'Permanent'],
  },
  {
    title: 'Coafuri',
    categories: [
      'Coafuri din perie',
      'Coafuri din perie + placă / ondulator',
      'Coafuri extensii',
      'Coafuri speciale',
    ],
  },
  {
    title: 'Manichiură — Pedichiură',
    categories: ['Manichiură - Pedichiură'],
  },
]

function priceLabel(price: string) {
  return price.replace(/\s*lei\s*/i, '').trim() + ' RON'
}

function PanelBlock({
  title,
  items,
}: {
  title: string
  items: { category: ServiceCategory; services: Service[] }[]
}) {
  return (
    <article className="flex h-full flex-col border border-line bg-surface/90 p-6 sm:p-7 lg:p-8">
      <h3 className="border-b border-line pb-4 font-display text-2xl text-text sm:text-3xl">
        {title}
      </h3>

      <div className="mt-5 flex flex-1 flex-col gap-7">
        {items.map(({ category, services }) => (
          <div key={category}>
            {items.length > 1 || category !== title ? (
              <p className="mb-3 text-[0.65rem] font-medium uppercase tracking-[0.2em] text-champagne-soft">
                {category}
              </p>
            ) : null}
            <ul className="space-y-3">
              {services.map((service) => (
                <li key={service.id}>
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="min-w-0 text-sm leading-snug text-text sm:text-[0.95rem]">
                      {service.name}
                    </span>
                    <span className="shrink-0 font-medium tabular-nums text-champagne-soft">
                      {priceLabel(service.price)}
                    </span>
                  </div>
                  {service.description ? (
                    <p className="mt-0.5 max-w-[90%] text-[0.7rem] leading-relaxed text-muted">
                      {service.description}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </article>
  )
}

export function PriceMenu() {
  const groups = servicesByCategory()
  const byCategory = new Map(
    groups.map((g) => [g.category, g.items] as const),
  )

  const panels = PANELS.map((panel) => ({
    title: panel.title,
    items: panel.categories
      .filter((c) => serviceCategories.includes(c))
      .map((category) => ({
        category,
        services: byCategory.get(category) ?? [],
      }))
      .filter((block) => block.services.length > 0),
  })).filter((panel) => panel.items.length > 0)

  return (
    <section
      id="tarife"
      className="border-t border-line bg-bg py-24 sm:py-28 lg:py-32"
      aria-labelledby="tarife-title"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
        <FadeIn>
          <SectionHeading
            eyebrow="Listă de prețuri"
            title="Tarifele salonului."
            subtitle="Aceeași listă ca în salon — alege serviciul și programează-te online."
            className="mb-12"
          />
        </FadeIn>

        <Stagger className="grid gap-5 md:grid-cols-2">
          {panels.map((panel) => (
            <StaggerItem key={panel.title}>
              <PanelBlock title={panel.title} items={panel.items} />
            </StaggerItem>
          ))}
        </Stagger>

        <FadeIn delay={0.15} className="mt-12 text-center">
          <Link
            to="/programari"
            data-booking-cta=""
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-champagne px-8 text-sm font-medium leading-none tracking-wide text-bg shadow-[var(--shadow-lift)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-champagne-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-champagne"
          >
            Programează un serviciu
            <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden />
          </Link>
        </FadeIn>
      </div>
    </section>
  )
}
