import { NavLink, useNavigate } from 'react-router-dom'
import {
  Captions,
  ChevronLeft,
  ChevronRight,
  Compass,
  Film,
  LayoutDashboard,
  Link2,
  LogOut,
  Scissors,
  Settings,
  Sparkles,
  UserCircle2,
  Wand2,
  X,
} from 'lucide-react'
import { useAuth } from '../../context/authContext'
import { PulseBar } from '../ui/Loader'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, badge: null },
  { to: '/discover', label: 'Discover Streams', icon: Compass, badge: 'LIVE' },
  { to: '/import', label: 'Import & Upload', icon: Link2, badge: null },
  { to: '/ai-detection', label: 'AI Clip Detection', icon: Wand2, badge: null },
  { to: '/editor', label: 'Clip Editor', icon: Scissors, badge: null },
  { to: '/my-clips', label: 'My Clips', icon: Film, badge: '14' },
  { to: '/captions', label: 'AI Caption Generator', icon: Captions, badge: null },
  { to: '/profile', label: 'User Profile', icon: UserCircle2, badge: null },
  { to: '/settings', label: 'Settings', icon: Settings, badge: null },
]

export function Sidebar({
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
}) {
  const navigate = useNavigate()
  const { signOut } = useAuth()

  const handleSignOut = async () => {
    await signOut()
    onCloseMobile?.()
    navigate('/login', { replace: true })
  }

  const sidebarContent = (isMobile = false) => {
    const isCompact = !isMobile && collapsed

    return (
      <div className="flex h-full flex-col bg-vice-charcoal/95 border-r border-white/[0.07]">
        {/* Brand Header */}
        <div
          className={[
            'flex items-center border-b border-white/[0.07]',
            isCompact ? 'flex-col gap-2.5 py-3.5 px-2' : 'h-16 justify-between gap-2 px-4',
          ].join(' ')}
        >
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-vice-surface border border-vice-purple/40 shadow-[0_0_18px_rgba(168,85,247,0.28)]">
              <Sparkles className="h-4 w-4 text-vice-blue" />
            </div>
            {!isCompact && (
              <div className="min-w-0">
                <p className="font-display truncate text-sm font-bold tracking-wider text-white">
                  VICEVAULT <span className="text-vice-purple">AI</span>
                </p>
                <p className="truncate text-[10px] tracking-wide text-vice-muted">
                  Enter the World of Vice.
                </p>
              </div>
            )}
          </div>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-vice-muted hover:bg-white/[0.06] hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-vice-surface text-vice-muted transition-colors hover:border-vice-purple/40 hover:text-white lg:inline-flex cursor-pointer"
            >
              {collapsed ? (
                <ChevronRight className="h-3.5 w-3.5" />
              ) : (
                <ChevronLeft className="h-3.5 w-3.5" />
              )}
            </button>
          )}
        </div>

        {/* Primary Navigation */}
        <nav aria-label="Primary Navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {!isCompact && (
            <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-vice-subtle">
              Studio Navigation
            </p>
          )}
          {NAV_ITEMS.map(({ to, label, icon: Icon, badge }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => isMobile && onCloseMobile?.()}
              title={isCompact ? label : undefined}
              className={({ isActive }) =>
                [
                  'group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-200',
                  isCompact ? 'justify-center px-2' : '',
                  isActive
                    ? 'bg-vice-purple/15 text-white border border-vice-purple/30 shadow-[0_8px_20px_-12px_rgba(168,85,247,0.55)]'
                    : 'text-vice-muted border border-transparent hover:bg-white/[0.05] hover:text-vice-text',
                ].join(' ')
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span
                      className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full vice-brand-gradient"
                      aria-hidden="true"
                    />
                  )}
                  <Icon
                    className={[
                      'h-[18px] w-[18px] shrink-0 transition-colors',
                      isActive
                        ? 'text-vice-blue'
                        : 'text-vice-subtle group-hover:text-vice-text',
                    ].join(' ')}
                  />
                  {!isCompact && <span className="flex-1 truncate">{label}</span>}
                  {!isCompact && badge && (
                    <span
                      className={[
                        'rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold',
                        badge === 'LIVE'
                          ? 'bg-vice-pink/20 text-pink-300 border border-vice-pink/35'
                          : 'bg-white/[0.07] text-vice-muted',
                      ].join(' ')}
                    >
                      {badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}

          <div className="pt-2">
            <button
              type="button"
              onClick={handleSignOut}
              title={isCompact ? 'Sign Out' : undefined}
              className={[
                'group flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium transition-all duration-200 cursor-pointer',
                'text-vice-subtle border border-white/[0.06] hover:border-rose-500/35 hover:bg-rose-500/10 hover:text-rose-200',
                isCompact ? 'justify-center px-2' : '',
              ].join(' ')}
            >
              <LogOut className="h-4 w-4 shrink-0 text-rose-400" />
              {!isCompact && <span className="truncate">Sign Out</span>}
            </button>
          </div>
        </nav>

        {/* Bottom Quota Card */}
        {!isCompact && (
          <div className="p-3">
            <div className="rounded-2xl vice-glass p-3.5 border border-white/[0.08]">
              <div className="flex items-center justify-between text-xs">
                <span className="font-display font-semibold text-vice-text">Vice Engine v1.0</span>
                <span className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  READY
                </span>
              </div>
              <div className="mt-3">
                <PulseBar progress={74} label="Monthly Render Quota" />
              </div>
              <p className="mt-2 font-mono text-[10px] text-vice-subtle">
                148 / 200 mins (Demo)
              </p>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={[
          'hidden lg:block shrink-0 transition-all duration-300',
          collapsed ? 'w-20' : 'w-64',
        ].join(' ')}
      >
        <div className="sticky top-0 h-screen">{sidebarContent(false)}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw]">{sidebarContent(true)}</aside>
        </div>
      )}
    </>
  )
}
