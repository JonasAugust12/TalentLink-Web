'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { Bookmark, Briefcase, Inbox, LogOut, MessageCircle, Settings, ShieldUser, Trophy, User as UserIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { User } from '@/types/user'
import HeaderUserAvatar from './HeaderUserAvatar'
import { getUserDisplayName, getUserProfileHref, isAdminUser } from './headerNav'

interface HeaderUserMenuProps {
  isAuthenticated: boolean
  onLogout: () => void
  user: User | null | undefined
}

export default function HeaderUserMenu({ isAuthenticated, onLogout, user }: HeaderUserMenuProps) {
  const t = useTranslations('Header')

  if (!isAuthenticated) {
    return (
      <>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/auth/signup">{t('signup')}</Link>
        </Button>
        <Button variant="default" size="sm" asChild>
          <Link href="/auth/login">{t('login')}</Link>
        </Button>
      </>
    )
  }

  return (
    <>
      <Button variant="link" size="icon" className="relative h-9 w-9" asChild>
        <Link href="/messages" aria-label={t('messages')}>
          <MessageCircle className="h-5 w-5" />
        </Link>
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="relative h-9 w-9 rounded-full p-0 hover:opacity-80">
            <HeaderUserAvatar user={user} />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium leading-none">{getUserDisplayName(user)}</p>
              {user?.email && <p className="text-xs leading-none text-muted-foreground">{user.email}</p>}
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href={getUserProfileHref(user)} className="flex cursor-pointer items-center">
              <UserIcon className="mr-2 h-4 w-4" />
              <span>{t('userMenu.myProfile')}</span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/challenge/my-challenges" className="flex cursor-pointer items-center">
              <Trophy className="mr-2 h-4 w-4" />
              <span>{t('userMenu.myChallengesEntries')}</span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/jobs/my-posts" className="flex cursor-pointer items-center">
              <Briefcase className="mr-2 h-4 w-4" />
              <span>{t('userMenu.myJobPosts')}</span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/jobs/my-applications" className="flex cursor-pointer items-center">
              <Inbox className="mr-2 h-4 w-4" />
              <span>{t('userMenu.myApplications')}</span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/blogs/saved" className="flex cursor-pointer items-center">
              <Bookmark className="mr-2 h-4 w-4" />
              <span>{t('userMenu.savedArticles')}</span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/settings/my-profile" className="flex cursor-pointer items-center">
              <Settings className="mr-2 h-4 w-4" />
              <span>{t('userMenu.settings')}</span>
            </Link>
          </DropdownMenuItem>
          {isAdminUser(user) && (
            <DropdownMenuItem asChild>
              <Link href="/admin" className="flex cursor-pointer items-center">
                <ShieldUser className="mr-2 h-4 w-4" />
                <span>{t('userMenu.adminDashboard')}</span>
              </Link>
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={onLogout} variant="destructive" className="cursor-pointer">
            <LogOut className="mr-2 h-4 w-4" />
            <span>{t('userMenu.logout')}</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}
