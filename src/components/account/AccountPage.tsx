import { useEffect, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Loader2, LogIn, Settings, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { LandingHeader } from '@/components/landing/LandingHeader'
import { LandingFooter } from '@/components/landing/LandingFooter'
import {
  Icon,
  LpContainer,
  Orbs,
  SectionBadge,
  type Orb,
} from '@/components/landing/lp'
import { useAuth, userDisplayName, userPlan } from '@/context/auth-context'
import { useEntitlements } from '@/context/subscription-context'
import { isKelviqConfigured } from '@/lib/kelviq'
import { openPortal, clearCheckoutPending } from '@/lib/kelviq-checkout'
import { PLAN_DISPLAY, type PlanId } from '@/lib/plans'
import { initials } from '@/lib/collab-identity'
import { cn } from '@/lib/format'

/* Account page (reached at /account, e.g. after a successful landing-page
   login). Wears the redesigned landing look (glass cards over soft blue glows,
   pill buttons — see landing/lp.tsx). Shows the signed-in identity, the
   subscription plan (Free vs. purchased), and a profile card of user details.
   Plan data comes from live Kelviq entitlements, falling back to Clerk
   metadata via userPlan() — see auth-context. */

/* A shorter page than the landing, so just the three drifting glows. */
const DESKTOP_ORBS: Orb[] = [
  { edge: 'left', x: -160, top: -120, w: 640, color: '#2563eb', opacity: 0.22, blur: 120, drift: 0 },
  { edge: 'right', x: -200, top: 220, w: 700, color: '#60a5fa', opacity: 0.3, blur: 130, drift: 6 },
  { edge: 'left', x: 320, top: 760, w: 520, color: '#a5b4fc', opacity: 0.32, blur: 120, drift: 11 },
]

const MOBILE_ORBS: Orb[] = [
  { edge: 'left', x: -180, top: -120, w: 420, color: '#2563eb', opacity: 0.22, blur: 90, drift: 0 },
  { edge: 'right', x: -200, top: 420, w: 440, color: '#60a5fa', opacity: 0.32, blur: 90, drift: 6 },
  { edge: 'left', x: -160, top: 1100, w: 400, color: '#a5b4fc', opacity: 0.35, blur: 90, drift: 11 },
]

/** The page's readable column, inside the landing's 1200px gutter. */
const COLUMN = 'mx-auto w-full max-w-[1000px]'

function fmtDate(iso: string | null | undefined): string | null {
  if (!iso) return null
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return null
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export function AccountPage() {
  const { isAuthenticated, isConfigured, loading, openLoginDialog } = useAuth()

  // Always start at the top when arriving on the account page.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // Landing here signed-out (e.g. deep link) prompts login rather than a blank.
  useEffect(() => {
    if (!loading && isConfigured && !isAuthenticated) openLoginDialog()
  }, [loading, isConfigured, isAuthenticated, openLoginDialog])

  return (
    <div className="lp-root relative flex min-h-screen flex-col overflow-x-clip bg-white text-lp-ink antialiased">
      <Orbs orbs={DESKTOP_ORBS} className="hidden lg:block" />
      <Orbs orbs={MOBILE_ORBS} className="lg:hidden" />

      <div className="relative flex flex-1 flex-col">
        {/* Same header as the marketing site, which shows a Sign out action
            while on /account. */}
        <LandingHeader />

        {/* Clear the fixed header pill (56px + 16px inset; 64px + 24px at lg). */}
        <main className="flex-1 pt-[112px] lg:pt-[152px]">
          <LpContainer>
            {loading ? (
              <AccountSkeleton />
            ) : isConfigured && !isAuthenticated ? (
              <SignedOut onSignIn={openLoginDialog} />
            ) : (
              <AccountBody />
            )}
          </LpContainer>
        </main>

        <LandingFooter />
      </div>
    </div>
  )
}

function SignedOut({ onSignIn }: { onSignIn: () => void }) {
  return (
    <div className="lp-card lp-rise mx-auto mt-6 flex max-w-[440px] flex-col items-center px-6 py-10 text-center lg:mt-12 lg:px-10 lg:py-12">
      <span className="flex size-12 items-center justify-center rounded-full bg-lp-blue/10 text-lp-blue">
        <LogIn className="size-5" />
      </span>
      <h1 className="mt-5 text-2xl leading-8 font-semibold tracking-[-0.02em] text-lp-ink">
        Sign in to view your account
      </h1>
      <p className="mt-2 text-sm leading-5 text-lp-muted">
        Log in to see your subscription and profile details.
      </p>
      <button
        type="button"
        onClick={onSignIn}
        className={cn(PRIMARY_BTN, 'mt-7 w-full sm:w-auto sm:px-8')}
      >
        Sign in
      </button>
    </div>
  )
}

/* Auth still resolving: hold the page's shape instead of a bare "Loading…". */
function AccountSkeleton() {
  return (
    <div className={COLUMN} aria-busy="true" aria-label="Loading account">
      <div className="flex animate-pulse items-center gap-4 lg:gap-5">
        <span className="size-14 shrink-0 rounded-full bg-lp-ink/10 lg:size-[72px]" />
        <div className="flex-1 space-y-2.5">
          <div className="h-8 w-48 rounded-lg bg-lp-ink/10 lg:h-10 lg:w-64" />
          <div className="h-4 w-40 rounded bg-lp-ink/5" />
        </div>
      </div>
      <div className="mt-8 grid gap-4 lg:mt-10 lg:grid-cols-[1.15fr_1fr] lg:gap-6">
        <SubscriptionCardSkeleton />
        <div className="lp-card h-[360px] animate-pulse" />
      </div>
    </div>
  )
}

function AccountBody() {
  const { user } = useAuth()
  const name = userDisplayName(user)
  const email = user?.email ?? ''

  return (
    <div className={COLUMN}>
      {/* 1 — Identity: avatar, name + email. */}
      <section className="lp-rise lp-d1">
        <SectionBadge>Your account</SectionBadge>
        <div className="mt-5 flex items-center gap-4 lg:gap-5">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-lp-blue text-lg font-semibold text-white shadow-[0_10px_24px_-8px_rgba(37,99,235,0.6)] ring-4 ring-white/80 lg:size-[72px] lg:text-2xl">
            {initials(name)}
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-[28px] leading-9 font-semibold tracking-[-0.03em] text-lp-ink lg:text-[40px] lg:leading-[48px]">
              {name}
            </h1>
            {email && email !== name && (
              <p className="truncate text-sm text-lp-muted lg:text-base">{email}</p>
            )}
          </div>
        </div>
      </section>

      <div className="mt-8 grid gap-4 lg:mt-10 lg:grid-cols-[1.15fr_1fr] lg:items-start lg:gap-6">
        <div className="lp-rise lp-d2 min-w-0">
          <SubscriptionCard />
        </div>
        <div className="lp-rise lp-d3 min-w-0">
          <ProfileCard />
        </div>
      </div>
    </div>
  )
}

const PRIMARY_BTN =
  'lp-btn inline-flex h-12 items-center justify-center gap-2 rounded-full bg-lp-blue px-6 text-[15px] font-medium text-white shadow-[0_8px_20px_-6px_rgba(37,99,235,0.55)] hover:bg-lp-blue-700 lg:h-11 lg:text-sm'

function SubscriptionCard() {
  const { user, getToken } = useAuth()
  const { subscription, planId, refresh, isLoading } = useEntitlements()
  const navigate = useNavigate()
  // Metadata plan is the display fallback (and the only source when Kelviq
  // isn't configured — live entitlements are unavailable then).
  const metaPlan = userPlan(user)

  // Show a successful-checkout toast on return from hosted checkout, then keep
  // pulling until the new plan appears. The plan settles asynchronously (Kelviq
  // → webhook → Clerk metadata), so a single immediate refresh races it and
  // lands stale ("Free"). refresh() re-resolves the plan server-side (kelviq-
  // plan) and reloads the Clerk user; poll it a few times with backoff so the
  // card flips on its own without a manual page reload.
  useEffect(() => {
    const url = new URL(window.location.href)
    if (url.searchParams.get('checkout') !== 'success') return
    url.searchParams.delete('checkout')
    window.history.replaceState(null, '', url.toString())
    // Checkout completed → clear the in-flight flag so returning to the pricing
    // page later doesn't wrongly report the checkout as abandoned.
    clearCheckoutPending()
    toast.success('Payment successful — your plan is now active.')

    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | undefined
    // Escalating delays (~ms) covering the typical webhook settlement window.
    const schedule = [1500, 2500, 3000, 4000, 5000]
    let i = 0
    const tick = async () => {
      await refresh()
      if (cancelled || i >= schedule.length) return
      timer = setTimeout(tick, schedule[i++])
    }
    timer = setTimeout(tick, schedule[i++])
    return () => {
      cancelled = true
      if (timer) clearTimeout(timer)
    }
  }, [refresh])

  const [busy, setBusy] = useState(false)

  const isPaid = subscription ? planId !== 'free' : metaPlan.isPaid
  // The plan whose features the card lists (same source as the name below).
  const effectivePlan: PlanId = subscription ? planId : metaPlan.id
  const displayName = subscription
    ? planId.charAt(0).toUpperCase() + planId.slice(1)
    : metaPlan.name
  const plan = PLAN_DISPLAY[effectivePlan]
  const billingCycle = subscription?.billingCycle ?? metaPlan.billingCycle
  const renews = fmtDate(subscription?.renewsAt ?? metaPlan.renewsAt)
  const endsAt = fmtDate(subscription?.endsAt)
  const status = subscription?.status ?? (isPaid ? 'active' : 'free')
  // A scheduled end date means the subscription is set to cancel at period end.
  const cancelling = !!subscription?.endsAt

  // "Everything in Free" reads as the list's lead-in, not a bullet (as on the
  // pricing cards).
  const [first, ...rest] = plan?.features ?? []
  const leadIn = first?.startsWith('Everything in') ?? false
  const features = leadIn ? rest : (plan?.features ?? [])

  // Everything self-serve (cancel, resume, plan changes, invoices, payment
  // methods) happens in Kelviq's hosted customer portal — one door. Any change
  // made there flows back automatically: the account page reads LIVE Kelviq
  // entitlements (so it reflects on the next load) and the kelviq-webhook
  // mirrors the plan into Clerk metadata (which is what the extension gates on).
  const openCustomerPortal = async () => {
    if (busy) return
    setBusy(true)
    const r = await openPortal(getToken)
    if (r.status === 'redirecting') return // navigating away; keep spinner
    if (r.status === 'failed') toast.error(r.message || 'Could not open the portal.')
    setBusy(false)
  }

  // Management requires a live subscription + billing backend.
  const canManage = isKelviqConfigured && !!subscription

  // Entitlements resolve async (Kelviq fetch after mount). The interim value
  // fails closed to Free, which is right for feature gates but wrong to
  // *display* — it flashes "Free" at paying users. Hold a skeleton instead.
  if (isLoading) return <SubscriptionCardSkeleton />

  // Paid plans wear the solid-blue "Most popular" treatment from the pricing
  // section; Free sits on a glass card like the other tiers there.
  const onBlue = isPaid

  return (
    <section
      aria-labelledby="subscription-heading"
      className={cn(
        'flex flex-col p-[26px] lg:p-8',
        onBlue
          ? 'rounded-2xl bg-lp-blue text-white shadow-[0_30px_60px_-20px_rgba(37,99,235,0.7)]'
          : 'lp-card',
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <h2
          id="subscription-heading"
          className={cn(
            'text-sm font-medium',
            onBlue ? 'text-[#dbeafe]' : 'text-lp-muted',
          )}
        >
          Subscription
        </h2>
        <span
          className={cn(
            'inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold',
            cancelling
              ? 'bg-[#fcd34d] text-lp-ink'
              : onBlue
                ? 'bg-white/20 text-white'
                : 'bg-lp-blue/10 text-lp-blue-700',
          )}
        >
          {cancelling ? (
            'Cancels soon'
          ) : isPaid ? (
            <>
              <Icon name="check" size={14} strokeWidth={2.75} />
              <span className="capitalize">{status}</span>
            </>
          ) : (
            'Free plan'
          )}
        </span>
      </div>

      <p className="mt-4 text-5xl leading-[52px] font-semibold tracking-[-0.03em]">
        {displayName}
      </p>
      {plan && (
        <p className={cn('mt-1.5 text-sm', onBlue ? 'text-[#dbeafe]' : 'text-lp-muted')}>
          {plan.tagline}
        </p>
      )}

      {isPaid && (
        <dl className="mt-6 text-sm">
          {billingCycle && (
            <Row label="Billing cycle" onBlue>
              <span className="capitalize">{billingCycle}</span>
            </Row>
          )}
          <Row label="Status" onBlue>
            <span className="capitalize">{status}</span>
          </Row>
          {cancelling && endsAt ? (
            <Row label="Access until" onBlue>
              {endsAt}
            </Row>
          ) : (
            renews && (
              <Row label="Renews on" onBlue>
                {renews}
              </Row>
            )
          )}
        </dl>
      )}

      {features.length > 0 && (
        <>
          <div
            aria-hidden="true"
            className={cn(
              'mt-6 mb-5 h-px',
              onBlue ? 'bg-white/25' : 'bg-[rgba(9,9,11,0.08)]',
            )}
          />
          <h3 className={cn('text-sm font-medium', onBlue ? 'text-white' : 'text-lp-ink')}>
            {leadIn ? `${first}, plus:` : 'Included in your plan'}
          </h3>
          <ul
            className={cn(
              'mt-3 flex flex-col gap-2.5 text-sm leading-5',
              onBlue ? 'text-white' : 'text-lp-text',
            )}
          >
            {features.map((f) => (
              <li key={f} className="flex gap-2.5">
                <Icon
                  name="check"
                  size={18}
                  strokeWidth={2.5}
                  className={cn('shrink-0', onBlue ? 'text-white' : 'text-lp-blue')}
                />
                {f}
              </li>
            ))}
          </ul>
        </>
      )}

      {!isPaid && (
        <p className="mt-5 text-sm leading-5 text-lp-muted">
          Upgrade to unlock the CSS color-format toggle, Color &amp; Font
          modes, the assets downloader, and more annotations.
        </p>
      )}

      <div className="mt-7 flex flex-col gap-2.5 sm:flex-row lg:mt-8">
        {/* Upgrade / downgrade always routes to the pricing cards. */}
        <a
          href="/#pricing"
          onClick={(e) => {
            e.preventDefault()
            navigate('/#pricing')
          }}
          className={cn(
            'sm:flex-1',
            onBlue
              ? 'lp-btn inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-6 text-[15px] font-medium text-lp-blue-700 shadow-[0_12px_28px_-8px_rgba(9,9,11,0.35)] hover:bg-[#eff6ff] lg:h-11 lg:text-sm'
              : PRIMARY_BTN,
          )}
        >
          {isPaid ? 'Change plan' : 'Upgrade plan'}
          {!isPaid && <Sparkles className="size-4" />}
        </a>

        {canManage && (
          <button
            type="button"
            onClick={() => void openCustomerPortal()}
            disabled={busy}
            aria-busy={busy}
            className={cn(
              'lp-btn inline-flex h-12 items-center sm:flex-1 justify-center gap-2 rounded-full px-6 text-[15px] font-medium disabled:pointer-events-none disabled:opacity-60 lg:h-11 lg:text-sm',
              onBlue
                ? 'backdrop-blur-[22px] backdrop-saturate-170 border border-white/45 bg-white/[0.16] text-white hover:bg-white/25'
                : 'border border-[rgba(9,9,11,0.1)] bg-white/70 text-lp-ink hover:bg-white',
            )}
          >
            {busy ? <Loader2 className="size-4 animate-spin" /> : <Settings className="size-4" />}
            Manage subscription
          </button>
        )}
      </div>
    </section>
  )
}

/* Mirrors the loaded card's layout (header row, big plan name, detail rows,
   full-width action) so nothing jumps when real data lands. */
function SubscriptionCardSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading subscription"
      className="lp-card flex flex-col p-[26px] lg:p-8"
    >
      <div className="flex animate-pulse items-center justify-between gap-4">
        <h2 className="text-sm font-medium text-lp-muted">Subscription</h2>
        <span className="h-6 w-24 rounded-full bg-lp-ink/5" />
      </div>
      <div className="mt-4 animate-pulse">
        <div className="h-12 w-32 rounded-lg bg-lp-ink/10" />
        <div className="mt-3 h-4 w-56 rounded bg-lp-ink/5" />
        <div className="mt-7 space-y-3">
          <div className="h-4 w-full rounded bg-lp-ink/5" />
          <div className="h-4 w-3/4 rounded bg-lp-ink/5" />
          <div className="h-4 w-2/3 rounded bg-lp-ink/5" />
        </div>
        <div className="mt-8 h-11 w-full rounded-full bg-lp-ink/10" />
      </div>
    </section>
  )
}

function ProfileCard() {
  const { user } = useAuth()
  const provider = user?.provider ?? 'email'
  const created = fmtDate(user?.createdAt)
  const lastSignIn = fmtDate(user?.lastSignInAt)

  return (
    <section
      aria-labelledby="profile-heading"
      className="lp-card flex flex-col p-[26px] lg:p-8"
    >
      <h2 id="profile-heading" className="text-sm font-medium text-lp-muted">
        Profile
      </h2>
      <dl className="mt-3 text-sm">
        <Row label="Full name">{userDisplayName(user)}</Row>
        <Row label="Email">{user?.email ?? '—'}</Row>
        <Row label="Email verified">
          {user?.emailVerified ? (
            <span className="inline-flex items-center gap-1 text-[#166534]">
              <Icon name="check" size={14} strokeWidth={2.75} /> Verified
            </span>
          ) : (
            'No'
          )}
        </Row>
        <Row label="Sign-in method">
          <span className="capitalize">{provider}</span>
        </Row>
        {created && <Row label="Member since">{created}</Row>}
        {lastSignIn && <Row label="Last sign in">{lastSignIn}</Row>}
        <Row label="User ID">
          <span className="lp-mono text-xs break-all text-lp-muted">
            {user?.id ?? '—'}
          </span>
        </Row>
      </dl>
    </section>
  )
}

function Row({
  label,
  children,
  onBlue = false,
}: {
  label: string
  children: ReactNode
  onBlue?: boolean
}) {
  return (
    <div
      className={cn(
        'flex items-start justify-between gap-6 border-b py-3 last:border-0 last:pb-0',
        onBlue ? 'border-white/20' : 'border-[rgba(9,9,11,0.06)]',
      )}
    >
      <dt className={cn('shrink-0', onBlue ? 'text-[#dbeafe]' : 'text-lp-muted')}>
        {label}
      </dt>
      <dd
        className={cn(
          'min-w-0 text-right font-medium [overflow-wrap:anywhere]',
          onBlue ? 'text-white' : 'text-lp-ink',
        )}
      >
        {children}
      </dd>
    </div>
  )
}
