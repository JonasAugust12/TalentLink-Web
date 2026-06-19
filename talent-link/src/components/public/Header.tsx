'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import LangSwitch from '@/components/public/LangSwitch'
import HeaderUserMenu from './HeaderUserMenu'
import MobileHeaderDrawer from './MobileHeaderDrawer'
import { isHeaderRouteActive, type HeaderNavigationItem } from './headerNav'

export default function Header() {
  const { isAuthenticated, user, logout } = useAuth()
  const pathname = usePathname()
  const router = useRouter()
  const t = useTranslations('Header')
  const [isOpen, setIsOpen] = useState(false)

  const navigationItems: HeaderNavigationItem[] = [
    { href: '/', label: t('navigation.home') },
    { href: '/discovery', label: t('navigation.discovery') },
    { href: '/jobs', label: t('navigation.jobs') },
    { href: '/challenge', label: t('navigation.challenge') },
    { href: '/blogs', label: t('navigation.blogs') },
    { href: '/about', label: t('navigation.about') },
    { href: '/help', label: t('navigation.help') },
  ]

  const handleLogout = () => {
    try {
      setIsOpen(false)
      logout()
      router.push('/auth/login')
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <header className="fixed left-0 right-0 top-0 z-50 flex w-full select-none items-center justify-center px-4 py-2 md:px-8">
      <div className="w-full rounded-xl border border-border/30 bg-background/60 shadow-sm backdrop-blur-xl supports-backdrop-filter:bg-background/40">
        <div className="mx-auto flex w-full max-w-[1320px] items-center justify-between px-4 py-2 md:px-6">
          <Link href="/" className="shrink-0 transition-opacity hover:opacity-80">
            <Image
              src="/Soundspal.png"
              alt="Soundspal Logo"
              width={120}
              height={32}
              className="h-7 w-auto"
            />
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            {navigationItems.map((item) => {
              const isActive = isHeaderRouteActive(pathname, item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-sm font-medium transition-colors hover:text-foreground ${
                    isActive ? 'text-foreground' : 'text-muted-foreground'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-3">
            <div className="md:hidden">
              <MobileHeaderDrawer
                isAuthenticated={isAuthenticated}
                isOpen={isOpen}
                navigationItems={navigationItems}
                onLogout={handleLogout}
                onOpenChange={setIsOpen}
                pathname={pathname}
                user={user}
              />
            </div>

            <div className="hidden items-center gap-3 md:flex">
              <HeaderUserMenu
                isAuthenticated={isAuthenticated}
                onLogout={handleLogout}
                user={user}
              />
              <LangSwitch />
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
