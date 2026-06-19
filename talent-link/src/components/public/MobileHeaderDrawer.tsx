'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { LogOut, Menu, MessageCircle, Trophy, User as UserIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'
import type { User } from '@/types/user'
import LangSwitch from './LangSwitch'
import HeaderUserAvatar from './HeaderUserAvatar'
import {
  getUserDisplayName,
  getUserProfileHref,
  isHeaderRouteActive,
  type HeaderNavigationItem,
} from './headerNav'

interface MobileHeaderDrawerProps {
  isAuthenticated: boolean
  isOpen: boolean
  navigationItems: HeaderNavigationItem[]
  onLogout: () => void
  onOpenChange: (open: boolean) => void
  pathname: string | null
  user: User | null | undefined
}

export default function MobileHeaderDrawer({
  isAuthenticated,
  isOpen,
  navigationItems,
  onLogout,
  onOpenChange,
  pathname,
  user,
}: MobileHeaderDrawerProps) {
  const t = useTranslations('Header')
  const closeDrawer = () => onOpenChange(false)

  return (
    <Drawer direction="right" open={isOpen} onOpenChange={onOpenChange}>
      <DrawerTrigger asChild>
        <Button variant="ghost" size="icon" className="h-9 w-9" aria-label="Open menu">
          <Menu className="h-5 w-5" />
        </Button>
      </DrawerTrigger>
      <DrawerContent className="h-full rounded-none border-l">
        <DrawerHeader className="px-6 pt-6 text-left">
          <DrawerTitle className="sr-only">Menu</DrawerTitle>
          <Link href="/" className="mb-6 block" onClick={closeDrawer}>
            <Image
              src="/Soundspal.png"
              alt="Soundspal Logo"
              width={120}
              height={32}
              className="h-7 w-auto"
            />
          </Link>
        </DrawerHeader>
        <div className="flex flex-col gap-6 px-6">
          <nav className="flex flex-col gap-4">
            {navigationItems.map((item) => {
              const isActive = isHeaderRouteActive(pathname, item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeDrawer}
                  className={`text-lg transition-colors hover:text-foreground ${
                    isActive ? 'font-semibold text-foreground' : 'text-muted-foreground'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>
          <div className="h-px bg-border/50" />
          {isAuthenticated ? (
            <div className="flex flex-col gap-4">
              <div className="mb-2 flex items-center gap-3">
                <HeaderUserAvatar user={user} className="h-10 w-10" />
                <div className="flex min-w-0 flex-col">
                  <span className="truncate font-medium">{getUserDisplayName(user)}</span>
                  {user?.email && (
                    <span className="truncate text-xs text-muted-foreground">{user.email}</span>
                  )}
                </div>
              </div>
              <Button variant="outline" className="justify-start gap-2" asChild>
                <Link href="/messages" onClick={closeDrawer}>
                  <MessageCircle className="h-4 w-4" />
                  {t('messages')}
                </Link>
              </Button>
              <Button variant="outline" className="justify-start gap-2" asChild>
                <Link href={getUserProfileHref(user)} onClick={closeDrawer}>
                  <UserIcon className="h-4 w-4" />
                  {t('userMenu.myProfile')}
                </Link>
              </Button>
              <Button variant="outline" className="justify-start gap-2" asChild>
                <Link href="/challenge/my-challenges" onClick={closeDrawer}>
                  <Trophy className="h-4 w-4" />
                  {t('userMenu.myChallengesEntries')}
                </Link>
              </Button>
              <Button
                variant="ghost"
                className="justify-start gap-2 text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={onLogout}
              >
                <LogOut className="h-4 w-4" />
                {t('userMenu.logout')}
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <Button variant="outline" asChild className="w-full">
                <Link href="/auth/login" onClick={closeDrawer}>
                  {t('login')}
                </Link>
              </Button>
              <Button variant="default" asChild className="w-full">
                <Link href="/auth/signup" onClick={closeDrawer}>
                  {t('signup')}
                </Link>
              </Button>
            </div>
          )}
        </div>
        <DrawerFooter className="mt-auto px-6 pb-6">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">{t('language')}</span>
            <LangSwitch />
          </div>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
