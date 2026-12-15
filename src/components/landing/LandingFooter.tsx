import { useLocation, useNavigate } from 'react-router-dom'
import { BrandMark, LpContainer } from './lp'

const NAV = [
  { label: 'Features', href: '#features' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'FAQ', href: '#faq' },
]

// Route links (not in-page anchors).
const LEGAL = [
  { label: 'Privacy Policy', to: '/privacy' },
  { label: 'Terms & Conditions', to: '/terms' },
]

const CONTACT_EMAIL = 'hello@trysparrowcss.com'

/* The footer is rendered on the landing page and on /account, /privacy and
   /terms — all on the white landing design (dark text on the white page). */
export function LandingFooter() {
  const navigate = useNavigate()
  const onLanding = useLocation().pathname === '/'

  // Same-page: smooth-scroll to the section. On pages without the landing
  // sections (/account, /privacy, /terms): navigate client-side to the landing
  // page and let RouterBridge scroll there.
  const handleNavClick = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    if (!onLanding) {
      navigate(`/${href}`) // e.g. "/#features"
      return
    }
    document.getElementById(href.slice(1))?.scrollIntoView({ behavior: 'smooth' })
  }

  const link = 'py-2.5 text-sm text-lp-body transition-colors hover:text-lp-ink lg:py-0'

  return (
    <footer className="lp-root relative overflow-hidden">
      <LpContainer>
        <div className="mt-12 flex flex-col gap-5 border-t border-[rgba(9,9,11,0.08)] pt-7 pb-10 lg:mt-16 lg:flex-row lg:items-center lg:justify-between lg:pt-8 lg:pb-12">
          <div className="flex items-center gap-2.5">
            <BrandMark size={28} />
            <span className="text-base font-semibold text-lp-ink lg:hidden">
              Sparrow
            </span>
            <span className="hidden text-sm text-lp-muted lg:inline">
              © 2026 Sparrow. All rights reserved.
            </span>
          </div>

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-4 gap-y-1 lg:flex lg:gap-6"
          >
            {NAV.map((item) => (
              <a
                key={item.label}
                href={onLanding ? item.href : `/${item.href}`}
                onClick={handleNavClick(item.href)}
                className={link}
              >
                {item.label}
              </a>
            ))}
            <a href={`mailto:${CONTACT_EMAIL}`} className={`${link} lg:hidden`}>
              Contact
            </a>
            {LEGAL.map((item) => (
              <a
                key={item.label}
                href={item.to}
                onClick={(e) => {
                  e.preventDefault()
                  navigate(item.to)
                }}
                className={link}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <span className="text-[13px] text-lp-muted lg:hidden">
            © 2026 Sparrow. All rights reserved.
          </span>
        </div>
      </LpContainer>
    </footer>
  )
}
