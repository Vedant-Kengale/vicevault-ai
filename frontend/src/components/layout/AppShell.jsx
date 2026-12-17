import { useState } from 'react'
import { Navbar } from './Navbar'
import { Sidebar } from './Sidebar'

export function AppShell({
  children,
  searchQuery,
  onSearchChange,
  platformFilter,
  onPlatformChange,
  onOpenNewClipModal,
  onNotifyClick,
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="flex min-h-screen vice-ambient-bg text-vice-text">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          platformFilter={platformFilter}
          onPlatformChange={onPlatformChange}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenNewClipModal={onOpenNewClipModal}
          onNotifyClick={onNotifyClick}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  )
}
