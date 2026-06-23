import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import LanguageSwitcher from '@/components/LanguageSwitcher'
import ThemeToggle from '@/components/ThemeToggle'
import {
  LayoutDashboardIcon,
  TagIcon,
  ReceiptTextIcon,
  LogOutIcon,
  MenuIcon,
  XIcon,
  BotIcon,
} from 'lucide-react'

export default function DashboardLayout() {
  const { user, signOut } = useAuth()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const navItems = [
    { to: '/dashboard', label: t.nav.overview, icon: LayoutDashboardIcon },
    { to: '/categories', label: t.nav.categories, icon: TagIcon },
    { to: '/transactions', label: t.nav.transactions, icon: ReceiptTextIcon },
    { to: '/ai-chat', label: t.aiChat?.title || 'AI Chat', icon: BotIcon },
  ]

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
        <div className="mx-auto flex h-14 sm:h-16 max-w-6xl items-center gap-2 sm:gap-4 px-4 sm:px-6">
          <span className="font-heading text-base sm:text-lg font-semibold tracking-tight">AkuntansiGo</span>
          <Separator orientation="vertical" className="hidden sm:block h-6" />

          {/* Desktop nav */}
          <nav className="hidden sm:flex flex-1 items-center gap-1">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.to === '/dashboard'}>
                {({ isActive }) => (
                  <Button
                    variant={isActive ? 'secondary' : 'ghost'}
                    size="sm"
                    className="gap-1.5"
                  >
                    <item.icon data-icon="inline-start" />
                    {item.label}
                  </Button>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Spacer for mobile */}
          <div className="flex-1 sm:hidden" />

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden lg:inline-block text-base text-muted-foreground">
              {user?.email}
            </span>
            <LanguageSwitcher />
            <ThemeToggle />
            <Button variant="ghost" size="icon-sm" onClick={handleSignOut} title={t.common.signOut}>
              <LogOutIcon />
              <span className="sr-only">{t.common.signOut}</span>
            </Button>

            {/* Mobile hamburger */}
            <Button
              variant="ghost"
              size="icon-sm"
              className="sm:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <XIcon /> : <MenuIcon />}
            </Button>
          </div>
        </div>

        {/* Mobile nav dropdown */}
        {mobileMenuOpen && (
          <nav className="sm:hidden border-t bg-background px-4 pb-3 pt-2 flex flex-col gap-1 animate-in slide-in-from-top-2 duration-200">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/dashboard'}
                onClick={() => setMobileMenuOpen(false)}
              >
                {({ isActive }) => (
                  <Button
                    variant={isActive ? 'secondary' : 'ghost'}
                    size="sm"
                    className="w-full justify-start gap-2"
                  >
                    <item.icon data-icon="inline-start" />
                    {item.label}
                  </Button>
                )}
              </NavLink>
            ))}
            {/* Show email on mobile menu */}
            <Separator className="my-1" />
            <span className="px-3 py-1 text-xs text-muted-foreground truncate">
              {user?.email}
            </span>
          </nav>
        )}
      </header>

      {/* Page Content */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 sm:gap-8 px-4 sm:px-6 py-4 sm:py-8">
        <Outlet />
      </main>
    </div>
  )
}
