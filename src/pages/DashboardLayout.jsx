import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import LanguageSwitcher from '@/components/LanguageSwitcher'
import {
  LayoutDashboardIcon,
  TagIcon,
  ReceiptTextIcon,
  LogOutIcon,
} from 'lucide-react'

export default function DashboardLayout() {
  const { user, signOut } = useAuth()
  const { t } = useLanguage()
  const navigate = useNavigate()

  const navItems = [
    { to: '/dashboard', label: t.nav.overview, icon: LayoutDashboardIcon },
    { to: '/categories', label: t.nav.categories, icon: TagIcon },
    { to: '/transactions', label: t.nav.transactions, icon: ReceiptTextIcon },
  ]

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-4 px-4">
          <span className="font-heading text-base font-semibold tracking-tight">AkuntansiGo</span>
          <Separator orientation="vertical" className="h-6" />
          <nav className="flex flex-1 items-center gap-1">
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
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-muted-foreground sm:inline-block">
              {user?.email}
            </span>
            <LanguageSwitcher />
            <Button variant="ghost" size="icon-sm" onClick={handleSignOut} title={t.common.signOut}>
              <LogOutIcon />
              <span className="sr-only">{t.common.signOut}</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Page Content */}
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
