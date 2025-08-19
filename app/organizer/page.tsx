"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/components/auth/AuthProvider"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import {
  Plus,
  Calendar,
  Users,
  Trophy,
  Briefcase,
  BarChart3,
  Settings,
  Eye,
  TrendingUp,
  Clock,
  Building,
  Star,
  FileText,
  Target,
} from "lucide-react"
import type { Hackathon } from "@/lib/types"
import { cn } from "@/lib/utils"

export default function OrganizerDashboard() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [hackathons, setHackathons] = useState<Hackathon[]>([])
  const [stats, setStats] = useState({
    totalHackathons: 0,
    totalParticipants: 0,
    activeHackathons: 0,
    totalSubmissions: 0,
  })
  const [loadingData, setLoadingData] = useState(true)

  useEffect(() => {
    if (!loading) {
      if (!user || user.role.toLowerCase() !== "organizer") {
        router.push("/")
        return
      }
      fetchDashboardData()
    }
  }, [user, loading, router])

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem("token")

      // Fetch hackathons
      const hackathonsResponse = await fetch("/api/organizer/hackathons", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const hackathonsData = await hackathonsResponse.json()

      if (hackathonsData.success) {
        setHackathons(hackathonsData.data)

        // Calculate stats
        const totalParticipants = hackathonsData.data.reduce(
          (sum: number, h: Hackathon) => sum + (h.totalParticipants || 0),
          0,
        )
        const activeHackathons = hackathonsData.data.filter(
          (h: Hackathon) => h.status === "PUBLISHED" || h.status === "ONGOING",
        ).length
        const totalSubmissions = hackathonsData.data.reduce(
          (sum: number, h: Hackathon) => sum + (h.totalSubmissions || 0), 
          0
        )

        setStats({
          totalHackathons: hackathonsData.data.length,
          totalParticipants: totalParticipants,
          activeHackathons: activeHackathons,
          totalSubmissions: totalSubmissions,
        })
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error)
    } finally {
      setLoadingData(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "DRAFT":
        return "bg-slate-50 text-slate-700 border-slate-200"
      case "PUBLISHED":
        return "bg-emerald-50 text-emerald-700 border-emerald-200"
      case "ONGOING":
        return "bg-blue-50 text-blue-700 border-blue-200"
      case "JUDGING":
        return "bg-amber-50 text-amber-700 border-amber-200"
      case "COMPLETED":
        return "bg-purple-50 text-purple-700 border-purple-200"
      default:
        return "bg-slate-50 text-slate-700 border-slate-200"
    }
  }

  const formatDate = (dateString?: string | Date | null) => {
    if (!dateString) return 'Not set'
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  const getHackathonProgress = (hackathon: Hackathon) => {
    if (!hackathon.startDate || !hackathon.endDate) return 0
    
    const now = new Date()
    const start = new Date(hackathon.startDate)
    const end = new Date(hackathon.endDate)

    if (now < start) return 0
    if (now > end) return 100

    const total = end.getTime() - start.getTime()
    const elapsed = now.getTime() - start.getTime()
    return Math.round((elapsed / total) * 100)
  }

  if (loading || loadingData) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="animate-pulse space-y-8">
            <div className="flex justify-between items-center">
              <div className="space-y-2">
                <div className="h-8 bg-muted rounded w-64"></div>
                <div className="h-4 bg-muted rounded w-48"></div>
              </div>
              <div className="h-10 bg-muted rounded w-40"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-card p-6 rounded-xl border">
                  <div className="h-4 bg-muted rounded w-1/2 mb-2"></div>
                  <div className="h-8 bg-muted rounded w-1/3"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary/5 via-background to-accent/5 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-12">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-primary rounded-xl flex items-center justify-center">
                  <Building className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h1 className="font-playfair font-bold text-2xl sm:text-4xl text-foreground mobile-text-lg">Organizer Dashboard</h1>
                  <p className="text-base sm:text-xl text-muted-foreground mobile-text-base truncate">Welcome back, {user?.fullName}</p>
                </div>
              </div>
            </div>
            <Button asChild size="lg" className="bg-gradient-primary hover:opacity-90 font-medium touch-target w-full sm:w-auto">
              <Link href="/organizer/hackathons/create">
                <Plus className="mr-2 h-5 w-5" />
                Create Hackathon
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-12">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-8 sm:mb-12">
          <Card className="border-2 hover:shadow-lg transition-all duration-200">
            <CardContent className="p-3 sm:p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground mb-1 mobile-text-base truncate">Total Hackathons</p>
                  <p className="text-xl sm:text-3xl font-bold text-foreground">{stats.totalHackathons}</p>
                  <p className="text-xs text-muted-foreground mt-1 hidden sm:block">All time events</p>
                </div>
                <div className="w-8 h-8 sm:w-12 sm:h-12 bg-primary/10 rounded-xl flex items-center justify-center ml-2">
                  <Trophy className="h-4 w-4 sm:h-6 sm:w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 hover:shadow-lg transition-all duration-200">
            <CardContent className="p-3 sm:p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground mb-1 mobile-text-base truncate">Total Participants</p>
                  <p className="text-xl sm:text-3xl font-bold text-foreground">{stats.totalParticipants}</p>
                  <p className="text-xs text-emerald-600 mt-1 hidden sm:flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" />
                    Growing community
                  </p>
                </div>
                <div className="w-8 h-8 sm:w-12 sm:h-12 bg-blue-500/10 rounded-xl flex items-center justify-center ml-2">
                  <Users className="h-4 w-4 sm:h-6 sm:w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 hover:shadow-lg transition-all duration-200">
            <CardContent className="p-3 sm:p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground mb-1 mobile-text-base truncate">Active Events</p>
                  <p className="text-xl sm:text-3xl font-bold text-foreground">{stats.activeHackathons}</p>
                  <p className="text-xs text-muted-foreground mt-1 hidden sm:block">Currently running</p>
                </div>
                <div className="w-8 h-8 sm:w-12 sm:h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center ml-2">
                  <Calendar className="h-4 w-4 sm:h-6 sm:w-6 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 hover:shadow-lg transition-all duration-200">
            <CardContent className="p-3 sm:p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground mb-1 mobile-text-base truncate">Total Submissions</p>
                  <p className="text-xl sm:text-3xl font-bold text-foreground">{stats.totalSubmissions}</p>
                  <p className="text-xs text-muted-foreground mt-1 hidden sm:block">Projects submitted</p>
                </div>
                <div className="w-8 h-8 sm:w-12 sm:h-12 bg-amber-500/10 rounded-xl flex items-center justify-center ml-2">
                  <FileText className="h-4 w-4 sm:h-6 sm:w-6 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="hackathons" className="space-y-6 sm:space-y-8">
          <TabsList className="grid w-full grid-cols-3 h-10 sm:h-12">
            <TabsTrigger value="hackathons" className="font-medium text-xs sm:text-sm">
              <span className="hidden sm:inline">My Hackathons</span>
              <span className="sm:hidden">Hackathons</span>
            </TabsTrigger>
            <TabsTrigger value="analytics" className="font-medium text-xs sm:text-sm">
              Analytics
            </TabsTrigger>
            <TabsTrigger value="quick-actions" className="font-medium text-xs sm:text-sm">
              <span className="hidden sm:inline">Quick Actions</span>
              <span className="sm:hidden">Actions</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="hackathons" className="space-y-8">
            {hackathons.length === 0 ? (
              <Card className="border-2 border-dashed border-border">
                <CardContent className="text-center py-16">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Trophy className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="font-playfair font-semibold text-2xl text-foreground mb-3">
                    Create Your First Hackathon
                  </h3>
                  <p className="text-muted-foreground mb-8 max-w-md mx-auto">
                    Start building your community by organizing exciting hackathons that bring developers together to
                    innovate and create.
                  </p>
                  <Button asChild size="lg" className="bg-gradient-primary hover:opacity-90 font-medium">
                    <Link href="/organizer/hackathons/create">
                      <Plus className="mr-2 h-5 w-5" />
                      Create Your First Hackathon
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {hackathons.map((hackathon) => (
                  <Card key={hackathon.id} className="hover:shadow-lg transition-all duration-200 border-2">
                    <CardHeader className="pb-3 sm:pb-4 p-4 sm:p-6">
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 mb-3">
                        <div className="flex gap-2 flex-wrap">
                          <Badge
                            variant={hackathon.mode === "HIRING" ? "default" : "secondary"}
                            className="flex items-center gap-1 px-2 py-1 text-xs"
                          >
                            {hackathon.mode === "HIRING" ? (
                              <Briefcase className="h-3 w-3" />
                            ) : (
                              <Trophy className="h-3 w-3" />
                            )}
                            {hackathon.mode === "HIRING" ? "Hiring" : "Innovation"}
                          </Badge>
                          <Badge className={cn("px-2 py-1 border text-xs", getStatusColor(hackathon.status))}>
                            {hackathon.status}
                          </Badge>
                        </div>
                        {hackathon.prizePool && (
                          <div className="text-sm font-semibold text-emerald-600">
                            ${hackathon.prizePool.toLocaleString()}
                          </div>
                        )}
                      </div>
                      <CardTitle className="text-lg sm:text-xl line-clamp-2 font-playfair mobile-text-base">{hackathon.title}</CardTitle>
                      <CardDescription className="line-clamp-2 mobile-text-base">{hackathon.description}</CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-3 sm:space-y-4 p-4 sm:p-6 pt-0">
                      {/* Progress Bar for Ongoing Events */}
                      {hackathon.status === "ONGOING" && (
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Progress</span>
                            <span className="font-medium">{getHackathonProgress(hackathon)}%</span>
                          </div>
                          <Progress value={getHackathonProgress(hackathon)} className="h-2" />
                        </div>
                      )}

                      {/* Stats Grid */}
                      <div className="grid grid-cols-2 gap-2 sm:gap-4">
                        <div className="text-center p-2 sm:p-3 bg-accent/5 rounded-lg border">
                          <div className="text-base sm:text-lg font-bold text-foreground">{hackathon.totalParticipants}</div>
                          <div className="text-xs text-muted-foreground mobile-text-base">Participants</div>
                        </div>
                        <div className="text-center p-2 sm:p-3 bg-accent/5 rounded-lg border">
                          <div className="text-base sm:text-lg font-bold text-foreground">{hackathon.totalTeams || 0}</div>
                          <div className="text-xs text-muted-foreground mobile-text-base">Teams</div>
                        </div>
                        <div className="text-center p-2 sm:p-3 bg-accent/5 rounded-lg border">
                          <div className="text-base sm:text-lg font-bold text-foreground">{hackathon.totalSubmissions || 0}</div>
                          <div className="text-xs text-muted-foreground mobile-text-base">Submissions</div>
                        </div>
                        <div className="text-center p-2 sm:p-3 bg-accent/5 rounded-lg border">
                          <div className="text-base sm:text-lg font-bold text-foreground">{hackathon.tracks?.length || 0}</div>
                          <div className="text-xs text-muted-foreground mobile-text-base">Tracks</div>
                        </div>
                      </div>

                      {/* Timeline - Hidden on mobile to reduce clutter */}
                      <div className="hidden sm:block space-y-2 text-sm">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          <span>Starts: {formatDate(hackathon.startDate)}</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          <span>Ends: {formatDate(hackathon.endDate)}</span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2 pt-2">
                        <Button asChild size="sm" variant="outline" className="flex-1 bg-transparent touch-target">
                          <Link href={`/hackathons/${hackathon.id}`}>
                            <Eye className="mr-1 h-3 w-3" />
                            <span className="hidden sm:inline">View</span>
                            <span className="sm:hidden">View</span>
                          </Link>
                        </Button>
                        <Button asChild size="sm" className="flex-1 bg-gradient-primary hover:opacity-90 touch-target">
                          <Link href={`/organizer/hackathons/${hackathon.id}`}>
                            <Settings className="mr-1 h-3 w-3" />
                            <span className="hidden sm:inline">Manage</span>
                            <span className="sm:hidden">Manage</span>
                          </Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6 sm:space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-8">
              {/* Performance Chart */}
              <Card className="border-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Hackathon Performance
                  </CardTitle>
                  <CardDescription>Track engagement across your events</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {hackathons.slice(0, 5).map((hackathon) => (
                      <div key={hackathon.id} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <div className="flex-1">
                            <p className="font-medium line-clamp-1 text-sm">{hackathon.title}</p>
                            <p className="text-xs text-muted-foreground">
                              {hackathon.totalParticipants} participants • {hackathon.totalSubmissions} submissions
                            </p>
                          </div>
                          <Badge className={cn("text-xs", getStatusColor(hackathon.status))}>{hackathon.status}</Badge>
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs text-muted-foreground">
                            <span>Engagement</span>
                            <span>
                              {hackathon.totalParticipants > 0
                                ? Math.round((hackathon.totalSubmissions / hackathon.totalParticipants) * 100)
                                : 0}
                              %
                            </span>
                          </div>
                          <Progress
                            value={
                              hackathon.totalParticipants > 0
                                ? (hackathon.totalSubmissions / hackathon.totalParticipants) * 100
                                : 0
                            }
                            className="h-2"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card className="border-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Recent Activity
                  </CardTitle>
                  <CardDescription>Latest updates from your hackathons</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {hackathons.slice(0, 4).map((hackathon, index) => (
                      <div key={hackathon.id} className="flex items-start gap-3">
                        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                          {hackathon.mode === "HIRING" ? (
                            <Briefcase className="h-4 w-4 text-primary" />
                          ) : (
                            <Trophy className="h-4 w-4 text-primary" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium line-clamp-1">{hackathon.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {hackathon.totalParticipants} participants joined
                          </p>
                          <p className="text-xs text-muted-foreground">{formatDate(hackathon.startDate)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="quick-actions" className="space-y-6 sm:space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {/* Create New Hackathon */}
              <Card className="border-2 hover:shadow-lg transition-all duration-200 cursor-pointer group">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                    <Plus className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">Create New Hackathon</h3>
                  <p className="text-muted-foreground text-sm mb-4">Start organizing your next innovation challenge</p>
                  <Button asChild className="w-full bg-gradient-primary hover:opacity-90">
                    <Link href="/organizer/hackathons/create">Get Started</Link>
                  </Button>
                </CardContent>
              </Card>

              {/* Manage Profile */}
              <Card className="border-2 hover:shadow-lg transition-all duration-200 cursor-pointer group">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                    <Settings className="h-8 w-8 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">Manage Profile</h3>
                  <p className="text-muted-foreground text-sm mb-4">Update your organizer profile and preferences</p>
                  <Button asChild variant="outline" className="w-full bg-transparent">
                    <Link href="/organizer/profile">Manage Profile</Link>
                  </Button>
                </CardContent>
              </Card>

              {/* View Analytics */}
              <Card className="border-2 hover:shadow-lg transition-all duration-200 cursor-pointer group">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                    <TrendingUp className="h-8 w-8 text-emerald-600" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">View Analytics</h3>
                  <p className="text-muted-foreground text-sm mb-4">Deep dive into your hackathon performance</p>
                  <Button asChild variant="outline" className="w-full bg-transparent">
                    <Link href="/organizer/analytics">View Reports</Link>
                  </Button>
                </CardContent>
              </Card>

              {/* Browse Templates */}
              <Card className="border-2 hover:shadow-lg transition-all duration-200 cursor-pointer group">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-purple-500/10 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                    <Target className="h-8 w-8 text-purple-600" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">Browse Templates</h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    Use pre-built templates for common hackathon types
                  </p>
                  <Button asChild variant="outline" className="w-full bg-transparent">
                    <Link href="/organizer/templates">Browse Templates</Link>
                  </Button>
                </CardContent>
              </Card>

              {/* Community */}
              <Card className="border-2 hover:shadow-lg transition-all duration-200 cursor-pointer group">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                    <Users className="h-8 w-8 text-amber-600" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">Join Community</h3>
                  <p className="text-muted-foreground text-sm mb-4">Connect with other organizers and share insights</p>
                  <Button asChild variant="outline" className="w-full bg-transparent">
                    <Link href="/community">Join Community</Link>
                  </Button>
                </CardContent>
              </Card>

              {/* Help & Support */}
              <Card className="border-2 hover:shadow-lg transition-all duration-200 cursor-pointer group">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                    <Star className="h-8 w-8 text-rose-600" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">Help & Support</h3>
                  <p className="text-muted-foreground text-sm mb-4">Get help organizing successful hackathons</p>
                  <Button asChild variant="outline" className="w-full bg-transparent">
                    <Link href="/help">Get Help</Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
