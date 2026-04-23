'use client'

import { Bus, ShoppingCart, UtensilsCrossed, Zap, Tv2, Heart, BookOpen,
         ShoppingBag, Home, Banknote, Package, LucideIcon } from 'lucide-react'

export type CategoryKey =
  | 'Transport' | 'Groceries' | 'Dining' | 'Utilities' | 'Entertainment'
  | 'Health' | 'Education' | 'Shopping' | 'Rent' | 'Cash' | 'Other'

export const CATEGORY_ICON_MAP: Record<CategoryKey, LucideIcon> = {
  Transport:     Bus,
  Groceries:     ShoppingCart,
  Dining:        UtensilsCrossed,
  Utilities:     Zap,
  Entertainment: Tv2,
  Health:        Heart,
  Education:     BookOpen,
  Shopping:      ShoppingBag,
  Rent:          Home,
  Cash:          Banknote,
  Other:         Package,
}

export const CATEGORY_COLORS: Record<CategoryKey, string> = {
  Transport:     '#6366f1',
  Groceries:     '#22c55e',
  Dining:        '#f97316',
  Utilities:     '#eab308',
  Entertainment: '#a855f7',
  Health:        '#ef4444',
  Education:     '#06b6d4',
  Shopping:      '#ec4899',
  Rent:          '#14b8a6',
  Cash:          '#84cc16',
  Other:         '#64748b',
}

interface CategoryIconProps {
  category: string
  size?: number
  color?: string
}

export function CategoryIcon({ category, size = 18, color }: CategoryIconProps) {
  const Icon = CATEGORY_ICON_MAP[category as CategoryKey] ?? Package
  const iconColor = color ?? CATEGORY_COLORS[category as CategoryKey] ?? '#64748b'
  return <Icon size={size} color={iconColor} strokeWidth={1.75} />
}
