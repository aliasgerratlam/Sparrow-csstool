import { useEffect, type ReactNode } from 'react'
import { LandingHeader } from '@/components/landing/LandingHeader'
import { LandingFooter } from '@/components/landing/LandingFooter'
import {
  LpContainer,
  Orbs,
  SectionBadge,
  type Orb,
} from '@/components/landing/lp'

/* Shared chrome for the static legal pages (/privacy, /terms). Wears the
   redesigned landing look (see landing/lp.tsx): soft blue glows behind a
   white page, the fixed glass LandingHeader on top, the light LandingFooter at
   the bottom, and the document itself on a glass card. The article body is
   rendered by each page via <LegalSection>/<LegalList>/<LegalLink>. */

/* Long, text-heavy pages: a few glows down the length, kept faint at the
   reading column so the copy stays crisp. */
const DESKTOP_ORBS: Orb[] = [
  { edge: 'left', x: -160, top: -120, w: 640, color: '#2563eb', opacity: 0.22, blur: 120, drift: 0 },
  { edge: 'right', x: -200, top: 260, w: 700, color: '#60a5fa', opacity: 0.3, blur: 130, drift: 6 },
  { edge: 'left', x: -240, top: 1400, w: 560, color: '#a5b4fc', opacity: 0.3, blur: 120, drift: 11 },
  { edge: 'right', x: -220, top: 2500, w: 600, color: '#93c5fd', opacity: 0.32, blur: 130 },
  { edge: 'left', x: -200, top: 3600, w: 560, color: '#2563eb', opacity: 0.14, blur: 130 },
]

const MOBILE_ORBS: Orb[] = [
  { edge: 'left', x: -180, top: -120, w: 420, color: '#2563eb', opacity: 0.22, blur: 90, drift: 0 },
  { edge: 'right', x: -200, top: 420, w: 440, color: '#60a5fa', opacity: 0.32, blur: 90, drift: 6 },
  { edge: 'left', x: -200, top: 1800, w: 400, color: '#a5b4fc', opacity: 0.3, blur: 90 },
  { edge: 'right', x: -200, top: 3400, w: 420, color: '#93c5fd', opacity: 0.35, blur: 90 },
  { edge: 'left', x: -200, top: 5000, w: 420, color: '#2563eb', opacity: 0.14, blur: 90 },
]

export function LegalPage({
  title,
  updated,
  intro,
  children,
}: {
  title: string
  updated: string
  intro?: ReactNode
  children: ReactNode
}) {
  // Legal links are reached from the footer of any page, so always start at top.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <div className="lp-root relative min-h-screen overflow-x-clip bg-white text-lp-ink antialiased">
      <Orbs orbs={DESKTOP_ORBS} className="hidden lg:block" />
      <Orbs orbs={MOBILE_ORBS} className="lg:hidden" />

      <div className="relative">
        <LandingHeader />

        {/* Clear the fixed header pill (56px + 16px inset; 64px + 24px at lg). */}
        <main className="pt-[112px] lg:pt-[152px]">
          <LpContainer>
            <div className="mx-auto w-full max-w-[800px]">
              <header className="lp-rise lp-d1 flex flex-col items-center text-center">
                <SectionBadge>Legal</SectionBadge>
                <h1 className="mt-3.5 text-[36px] leading-[42px] font-semibold tracking-[-0.035em] text-lp-ink md:mt-4 md:text-5xl md:leading-[56px] lg:text-[56px] lg:leading-16">
                  {title}
                </h1>
                <p className="mt-3 text-sm text-lp-muted lg:mt-4">
                  Last updated: {updated}
                </p>
              </header>

              <div className="lp-card lp-rise lp-d2 mt-8 px-5 py-7 sm:px-8 sm:py-9 lg:mt-12 lg:px-14 lg:py-12">
                {intro && (
                  <div className="flex flex-col gap-3 border-b border-[rgba(9,9,11,0.08)] pb-7 text-base leading-7 text-lp-text lg:pb-9 lg:text-[17px] lg:leading-[30px]">
                    {intro}
                  </div>
                )}
                <article className="mt-7 flex flex-col gap-9 first:mt-0 lg:mt-9 lg:gap-11">
                  {children}
                </article>
              </div>
            </div>
          </LpContainer>
        </main>

        <LandingFooter />
      </div>
    </div>
  )
}

/* A titled section within a legal document. */
export function LegalSection({
  heading,
  children,
}: {
  heading: string
  children: ReactNode
}) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xl leading-7 font-semibold tracking-[-0.02em] text-lp-ink lg:text-2xl lg:leading-8">
        {heading}
      </h2>
      <div className="flex flex-col gap-3 text-[15px] leading-[26px] text-lp-body lg:text-base lg:leading-7">
        {children}
      </div>
    </section>
  )
}

/* Bulleted list matching the body copy style: the landing's blue dot bullets. */
export function LegalList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="flex flex-col gap-2">
      {items.map((item, i) => (
        <li key={i} className="flex gap-3">
          <span
            aria-hidden="true"
            className="mt-[11px] size-1.5 shrink-0 rounded-full bg-lp-blue lg:mt-3"
          />
          <span className="min-w-0">{item}</span>
        </li>
      ))}
    </ul>
  )
}

/* Inline link inside legal copy (e.g. the contact address). */
export function LegalLink({
  href,
  children,
}: {
  href: string
  children: ReactNode
}) {
  return (
    <a
      href={href}
      className="font-medium text-lp-blue underline decoration-lp-blue/30 underline-offset-[3px] transition-colors hover:text-lp-blue-700 hover:decoration-lp-blue-700"
    >
      {children}
    </a>
  )
}
