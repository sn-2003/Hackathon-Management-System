"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useAuth } from "@/components/auth/AuthProvider"
import { cn } from "@/lib/utils"
import { 
  Home, 
  Trophy, 
  User, 
  BarChart3, 
  Plus, 
  Star,
  Settings 
} from "lucide-react"

export function BottomNav() {
  const { user } = useAuth()
  const pathname = usePathname()

  if (!user) return null

  const getNavItems = () => {
    const normalizedRole = user.role.toLowerCase()
    switch (normalizedRole) {
      case "organizer":
        return [
          { href: "/organizer", label: "Dashboard", icon: BarChart3, id: "dashboard" },
          { href: "/organizer/hackathons/create", label: "Create", icon: Plus, id: "create" },
          { href: "/hackathons", label: "Discover", icon: Trophy, id: "discover" },
          { href: "/profile", label: "Profile", icon: User, id: "profile" },
        ]
      case "participant":
        return [
          { href: "/participant", label: "Dashboard", icon: BarChart3, id: "dashboard" },
          { href: "/hackathons", label: "Discover", icon: Trophy, id: "discover" },
          { href: "/", label: "Home", icon: Home, id: "home" },
          { href: "/profile", label: "Profile", icon: User, id: "profile" },
        ]
      case "judge":
        return [
          { href: "/judge", label: "Dashboard", icon: Star, id: "dashboard" },
          { href: "/hackathons", label: "Discover", icon: Trophy, id: "discover" },
          { href: "/", label: "Home", icon: Home, id: "home" },
          { href: "/profile", label: "Profile", icon: User, id: "profile" },
        ]
      case "admin":
        return [
          { href: "/admin", label: "Admin", icon: Settings, id: "admin" },
          { href: "/hackathons", label: "Discover", icon: Trophy, id: "discover" },
          { href: "/", label: "Home", icon: Home, id: "home" },
          { href: "/profile", label: "Profile", icon: User, id: "profile" },
        ]
      default:
        return [
          { href: "/", label: "Home", icon: Home, id: "home" },
          { href: "/hackathons", label: "Discover", icon: Trophy, id: "discover" },
          { href: "/profile", label: "Profile", icon: User, id: "profile" },
        ]
    }
  }

  const navItems = getNavItems()

  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/"
    }
    return pathname.startsWith(href)
  }

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 safe-area-pb ios-fix">
      <nav className="flex items-center justify-around py-2 px-4 max-w-md mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon
          const active = isActive(item.href)
          
          return (
            <Link
              key={item.id}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center min-w-0 flex-1 py-2 px-1 text-xs font-medium transition-colors",
                active 
                  ? "text-blue-600" 
                  : "text-gray-500 hover:text-gray-700"
              )}
            >
              <Icon 
                className={cn(
                  "h-5 w-5 mb-1",
                  active ? "text-blue-600" : "text-gray-500"
                )} 
              />
              <span className={cn(
                "truncate text-center leading-tight",
                active ? "text-blue-600 font-semibold" : "text-gray-500"
              )}>
                {item.label}
              </span>
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
