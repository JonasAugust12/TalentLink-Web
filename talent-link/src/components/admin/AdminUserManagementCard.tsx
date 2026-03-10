'use client'

import Image from 'next/image'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { MapPin, ShieldCheck, Star, Ban } from 'lucide-react'
import type { AdminUser } from '@/types/admin'
import { cn } from '@/lib/utils'

interface AdminUserManagementCardProps {
  user: AdminUser
  onClick?: (userId: string) => void
}

export function AdminUserManagementCard({
  user,
  onClick,
}: AdminUserManagementCardProps) {
  const statusColor =
    user.status === 'active'
      ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30'
      : user.status === 'banned'
        ? 'bg-red-500/10 text-red-600 border-red-500/30'
        : 'bg-amber-500/10 text-amber-600 border-amber-500/30'

  return (
    <Card
      className={cn(
        'group relative border-border/50 bg-card/70 backdrop-blur-sm transition-all duration-300 flex flex-col hover:shadow-lg hover:-translate-y-1 hover:border-primary/30 cursor-pointer min-h-[240px] h-full',
        user.status === 'banned' && 'opacity-75',
      )}
      onClick={() => onClick?.(user.id)}
    >
      <CardContent className="p-4 flex flex-col h-full gap-3">
        {/* Status & Verification Indicators */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          {user.is_verified && (
            <ShieldCheck className="w-4 h-4 text-blue-500" />
          )}
          {user.is_featured && <Star className="w-4 h-4 text-amber-500 fill-amber-500" />}
          {user.status === 'banned' && <Ban className="w-4 h-4 text-red-500" />}
        </div>

        {/* User Avatar & Info */}
        <div className="flex flex-col items-center text-center gap-2 mb-2">
          <div className="relative w-16 h-16 rounded-full overflow-hidden bg-gradient-to-br from-primary/20 to-primary/10 flex-shrink-0 ring-2 ring-border/50 group-hover:ring-primary/30 transition-all">
            {user.avatar_url ? (
              <Image
                src={user.avatar_url}
                alt={user.display_name || user.username}
                fill
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xl font-bold text-primary">
                {(user.display_name || user.username || '?').charAt(0).toUpperCase()}
              </div>
            )}
          </div>

          <div className="w-full">
            <h3 className="font-semibold text-sm truncate group-hover:text-primary transition-colors mb-0.5">
              {user.display_name || user.username}
            </h3>
            <p className="text-xs text-muted-foreground truncate">@{user.username}</p>
            {user.email && (
              <p className="text-xs text-muted-foreground truncate">{user.email}</p>
            )}
          </div>
        </div>

        {/* Role & Status Badges */}
        <div className="flex justify-center gap-1.5 flex-wrap mb-2">
          <Badge variant="outline" className="capitalize border-primary/30 text-primary">
            {user.role}
          </Badge>
          <Badge variant="outline" className={cn('capitalize', statusColor)}>
            {user.status}
          </Badge>
        </div>

        {/* Bio */}
        {user.brief_bio && (
          <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
            {user.brief_bio}
          </p>
        )}

        {/* Genres */}
        {user.genres && user.genres.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {user.genres.slice(0, 3).map((genre) => (
              <Badge key={genre.id} variant="secondary" className="text-xs px-2 py-0">
                {genre.name}
              </Badge>
            ))}
            {user.genres.length > 3 && (
              <Badge variant="secondary" className="text-xs px-2 py-0">
                +{user.genres.length - 3}
              </Badge>
            )}
          </div>
        )}

        {/* Location */}
        {(user.city || user.country) && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
            <MapPin className="w-3 h-3" />
            <span className="truncate">
              {[user.city, user.country].filter(Boolean).join(', ')}
            </span>
          </div>
        )}

        {/* Spacer to push date to bottom */}
        <div className="flex-grow" />

        {/* Created Date */}
        <p className="text-xs text-muted-foreground/70 text-center">
          Joined {new Date(user.created_at).toLocaleDateString()}
        </p>
      </CardContent>
    </Card>
  )
}
