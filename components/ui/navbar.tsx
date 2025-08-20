"use client"

import { useState } from "react"
import Link from "next/link"
import { useAuth } from "@/components/auth/AuthProvider"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Zap, User, LogOut, Settings, Menu, Star, BarChart3, Plus, Trophy } from "lucide-react"

export function Navbar() {
  const { user, logout } = useAuth()
  const [isOpen, setIsOpen] = useState(false)

  const getDashboardLink = (role: string) => {
    const normalizedRole = role?.toLowerCase()
    switch (normalizedRole) {
      case "organizer":
        return "/organizer"
      case "judge":
        return "/judge"
      case "participant":
        return "/participant"
      case "admin":
        return "/admin"
      default:
        return "/hackathons"
    }
  }

  const getNavItems = () => {
    if (!user) return []

    const normalizedRole = user.role.toLowerCase()
    switch (normalizedRole) {
      case "organizer":
        return [
          { href: "/organizer", label: "Dashboard", icon: BarChart3 },
          { href: "/organizer/hackathons/create", label: "Create Event", icon: Plus },
          { href: "/hackathons", label: "Discover", icon: Trophy },
        ]
      case "participant":
        return [
          { href: "/participant", label: "Dashboard", icon: User },
          { href: "/hackathons", label: "Discover", icon: Trophy },
        ]
      case "judge":
        return [
          { href: "/judge", label: "Dashboard", icon: Star },
          { href: "/hackathons", label: "Discover", icon: Trophy },
        ]
      case "admin":
        return [
          { href: "/admin", label: "Admin Panel", icon: Settings },
          { href: "/hackathons", label: "Discover", icon: Trophy },
        ]
      default:
        return [{ href: "/hackathons", label: "Discover", icon: Trophy }]
    }
  }

  const navItems = getNavItems()

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/10 backdrop-blur-lg bg-gradient-to-r from-gray-50/80 to-gray-100/80 shadow-[0_8px_32px_rgba(0,0,0,0.1)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg flex items-center justify-center shadow-lg group-hover:shadow-blue-500/20 transition-all duration-300 transform group-hover:scale-105">
              <Zap className="h-4 w-4 text-white" fill="currentColor" />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-indigo-700 tracking-tight">HackForge</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center space-x-2 px-4 py-2.5 rounded-lg text-sm font-medium text-gray-700 hover:text-blue-700 hover:bg-white/60 backdrop-blur-sm transition-all duration-200 border border-white/20 shadow-sm hover:shadow-md hover:shadow-blue-100/50 touch-target"
                >
                  <Icon className="h-4 w-4 text-blue-600" />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </div>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            {user ? (
              <>
                {/* Desktop User Menu */}
                <div className="hidden md:block">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="flex items-center space-x-3 px-3 py-2 h-auto hover:bg-gray-100">
                        <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center">
                          <User className="h-4 w-4 text-white" />
                        </div>
                        <div className="text-left">
                          <p className="text-sm font-medium text-gray-900">{user.fullName}</p>
                          <p className="text-xs text-gray-500 capitalize">{user.role}</p>
                        </div>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-64">
                      <div className="px-3 py-2">
                        <p className="text-sm font-medium">{user.fullName}</p>
                        <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
                      </div>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link href={getDashboardLink(user.role)} className="flex items-center">
                          <BarChart3 className="mr-3 h-4 w-4" />
                          Dashboard
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/profile" className="flex items-center">
                          <Settings className="mr-3 h-4 w-4" />
                          Profile Settings
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={logout} className="flex items-center text-destructive">
                        <LogOut className="mr-3 h-4 w-4" />
                        Sign Out
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {/* Mobile Menu */}
                <div className="md:hidden">
                  <Sheet open={isOpen} onOpenChange={setIsOpen}>
                    <SheetTrigger asChild>
                      <Button variant="ghost" className="p-0 h-9 w-9 rounded-full border border-gray-200 bg-white/80 hover:bg-white/90 shadow-sm hover:shadow-md transition-all duration-200">
                        <User className="h-4 w-4 text-gray-700" />
                      </Button>
                    </SheetTrigger>
                    <SheetContent side="right" className="w-80">
                      <div className="flex flex-col h-full">
                        <div className="flex items-center space-x-3 pb-6 border-b">
                          <div className="w-12 h-12 bg-gray-600 rounded-full flex items-center justify-center">
                            <User className="h-6 w-6 text-white" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{user.fullName}</p>
                            <p className="text-sm text-gray-500 capitalize">{user.role}</p>
                          </div>
                        </div>

                        <div className="flex-1 py-6">
                          <div className="space-y-1">
                            {navItems.map((item) => {
                              const Icon = item.icon
                              return (
                                <Link
                                  key={item.href}
                                  href={item.href}
                                  onClick={() => setIsOpen(false)}
                                  className="flex items-center space-x-3 px-3 py-3 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
                                >
                                  <Icon className="h-5 w-5" />
                                  <span className="font-medium">{item.label}</span>
                                </Link>
                              )
                            })}
                          </div>
                        </div>

                        <div className="border-t pt-6 space-y-1">
                          <Link
                            href="/profile"
                            onClick={() => setIsOpen(false)}
                            className="flex items-center space-x-3 px-3 py-3 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
                          >
                            <Settings className="h-5 w-5" />
                            <span className="font-medium">Profile Settings</span>
                          </Link>
                          <button
                            onClick={() => {
                              logout()
                              setIsOpen(false)
                            }}
                            className="flex items-center space-x-3 px-3 py-3 rounded-lg text-destructive hover:bg-destructive/10 transition-colors w-full text-left"
                          >
                            <LogOut className="h-5 w-5" />
                            <span className="font-medium">Sign Out</span>
                          </button>
                        </div>
                      </div>
                    </SheetContent>
                  </Sheet>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-3">
                <Button variant="ghost" asChild className="font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100">
                  <Link href="/auth/login">Sign in</Link>
                </Button>
                <Button asChild className="bg-blue-600 hover:bg-blue-700 font-medium">
                  <Link href="/auth/register">Get started</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
