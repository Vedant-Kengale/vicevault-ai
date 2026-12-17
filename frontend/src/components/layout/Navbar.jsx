import { useNavigate } from 'react-router-dom'
import { Bell, Menu, Plus, Sparkles } from 'lucide-react'
import { FaTiktok, FaYoutube, FaInstagram } from 'react-icons/fa'
import { SiKick } from 'react-icons/si'
import { useMockAuth } from '../../context/authContext'
import { Button, Dropdown, SearchBar } from '../ui'

const PLATFORM_OPTIONS = [
  { value: 'all', label: 'All Platforms', description: '9:16 & 16:9 presets' },
  {
    value: 'tiktok',
    label: 'TikTok Vertical',
    description: '9:16 • Safe-zone captions',
    icon: <FaTiktok className="h-3.5 w-3.5 text-vice-pink" />,
  },
  {
    value: 'shorts',
    label: 'YouTube Shorts',
    description: '9:16 • 60s max pacing',
    icon: <FaYoutube className="h-3.5 w-3.5 text-rose-400" />,
  },
  {
    value: 'reels',
    label: 'Instagram Reels',
    description: '9:16 • High-contrast hook',
    icon: <FaInstagram className="h-3.5 w-3.5 text-vice-purple" />,
  },
  {
    value: 'kick',
    label: 'Kick Clips',
    description: '16:9 & 9:16 • Stream VODs',
    icon: <SiKick className="h-3.5 w-3.5 text-[#53FC18]" />,
  },
]

export function Navbar({
  searchQuery = '',
  onSearchChange,
  platformFilter = 'all',
  onPlatformChange,
  onOpenMobileMenu,
  onOpenNewClipModal,
  onNotifyClick,
}) {
  const navigate = useNavigate()
  const { user } = useMockAuth()

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-vice-charcoal/80 backdrop-blur-xl">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
        {/* Left: Mobile Trigger + Search */}
        <div className="flex flex-1 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-vice-surface text-vice-text transition-colors hover:border-vice-purple/40 lg:hidden cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>

          <SearchBar
            value={searchQuery}
            onChange={onSearchChange}
            placeholder="Search clips, hooks, or timecodes..."
            className="w-full max-w-md"
          />
        </div>

        {/* Right: Platform Filter + Actions */}
        <div className="flex items-center gap-2.5">
          <div className="hidden md:block">
            <Dropdown
              options={PLATFORM_OPTIONS}
              value={platformFilter}
              onChange={onPlatformChange}
              align="right"
            />
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={onNotifyClick}
            aria-label="Notifications"
            className="relative border border-white/[0.08] bg-vice-surface/70"
          >
            <Bell className="h-4 w-4" />
            <span
              className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-vice-pink"
              aria-hidden="true"
            />
          </Button>

          <Button
            variant="primary"
            size="md"
            onClick={onOpenNewClipModal}
            leftIcon={<Plus className="h-4 w-4" />}
          >
            <span className="hidden sm:inline">New Clip Run</span>
            <span className="sm:hidden">New</span>
          </Button>

          <button
            type="button"
            onClick={() => navigate(user.isAuthenticated ? '/profile' : '/login')}
            className="hidden h-9 items-center gap-2 rounded-xl border border-white/10 bg-vice-surface/90 px-2.5 transition-colors hover:border-vice-purple/40 xl:flex cursor-pointer"
            title={user.isAuthenticated ? 'Open User Profile' : 'Sign In'}
          >
            <div className="flex h-6 w-6 items-center justify-center rounded-lg vice-brand-gradient text-[11px] font-bold text-white">
              <Sparkles className="h-3.5 w-3.5" />
            </div>
            <span className="max-w-[96px] truncate text-xs font-medium text-vice-text">
              {user.isAuthenticated ? user.name.split(' ')[0] : 'Sign In'}
            </span>
          </button>
        </div>
      </div>
    </header>
  )
}
