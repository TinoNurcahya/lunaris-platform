import React from 'react';
import { cn } from '@/lib/utils';

interface UserAvatarProps {
  user: {
    name?: string;
    avatar_url?: string;
  } | null;
  className?: string;
}

export default function UserAvatar({ user, className }: UserAvatarProps) {
  if (!user) return null;

  return user.avatar_url ? (
    <img
      src={user.avatar_url}
      alt={user.name}
      className={cn("w-8 h-8 rounded-full object-cover", className)}
    />
  ) : (
    <div className={cn("w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-white text-sm font-bold shadow-md", className)}>
      {user.name?.charAt(0).toUpperCase() || 'U'}
    </div>
  );
}
