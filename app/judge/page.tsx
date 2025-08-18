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
import { Calendar, Trophy, Briefcase, FileText, Star, Clock, CheckCircle, Award, TrendingUp, Gavel } from "lucide-react"
import type { Judge } from "@/lib/types"
import { cn } from "@/lib/utils"

export default function JudgeDashboard() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [judgeAssignments, setJudgeAssignments] = useState<Judge[]>([])
  const [stats, setStats] = useState({
    totalAssignments: 0,
    activeHackathons: 0,
    completedEvaluations: 0,
    pendingEvaluations: 0,
  })
  const [loadingData, setLoadingData] = useState(true)

  useEffect(() => {
    if (!loading) {
      if (!user || user.role !== 'JUDGE') {
        router.push("/")
        return
      }
      fetchDashboardData()
    }
  }, [user, loading, router])

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem("token")

      // Fetch judge assignments
      const assignmentsResponse = await fetch("/api/judge/assignments", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const assignmentsData = await assignmentsResponse.json()

      if (assignmentsData.success) {
        setJudgeAssignments(assignmentsData.data)

        // Calculate stats
        const activeHackathons = assignmentsData.data.filter(
          (j: Judge) => j.hackathon?.status === 'ONGOING' || j.hackathon?.status === 'JUDGING',
        ).length

        setStats({
          totalAssignments: assignmentsData.data.length,
          activeHackathons: activeHackathons,
          completedEvaluations: 0, // TODO: Calculate based on scores
          pendingEvaluations: 0, // TODO: Calculate based on submissions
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
      case 'PUBLISHED':
        return "bg-emerald-50 text-emerald-700 border-emerald-200"
      case 'ONGOING':
        return "bg-blue-50 text-blue-700 border-blue-200"
      case 'JUDGING':
        return "bg-amber-50 text-amber-700 border-amber-200"
      case 'COMPLETED':
        return "bg-purple-50 text-purple-700 border-purple-200"
      default:
        return "bg-slate-50 text-slate-700 border-slate-200"
    }
  }

  const formatDate = (dateString: string | Date | null | undefined) => {
    if (!dateString) return 'N/A';
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  const getJudgingProgress = (assignment: Judge) => {
    // Mock progress calculation - in real app, calculate based on scored vs total submissions
    return Math.floor(Math.random() * 100)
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
      <div className="bg-gradient-to-br from-amber-500/10 via-background to-orange-500/10 border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center">
                  <Gavel className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="font-playfair font-bold text-4xl text-foreground">Judge Dashboard</h1>
                  <p className="text-xl text-muted-foreground">Welcome back, {user?.fullName || 'Judge'}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge className="bg-amber-100 text-amber-800 border-amber-200 px-3 py-1">
                  <Star className="h-3 w-3 mr-1" />
                  Expert Judge
                </Badge>
                <Badge variant="outline" className="px-3 py-1">
                  {stats.activeHackathons} Active Assignments
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <Card className="border-2 hover:shadow-lg transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Total Assignments</p>
                  <p className="text-3xl font-bold text-foreground">{stats.totalAssignments}</p>
                  <p className="text-xs text-muted-foreground mt-1">All time hackathons</p>
                </div>
                <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center">
                  <FileText className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 hover:shadow-lg transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Active Hackathons</p>
                  <p className="text-3xl font-bold text-foreground">{stats.activeHackathons}</p>
                  <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" />
                    Ready to judge
                  </p>
                </div>
                <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center">
                  <Calendar className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 hover:shadow-lg transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Completed Evaluations</p>
                  <div className="text-3xl font-bold">{stats.completedEvaluations}</div>
                  <p className="text-xs text-muted-foreground mt-1">Projects scored</p>
                </div>
                <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center">
                  <CheckCircle className="h-6 w-6 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 hover:shadow-lg transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Pending Evaluations</p>
                  <p className="text-3xl font-bold text-foreground">{stats.pendingEvaluations}</p>
                  <p className="text-xs text-muted-foreground mt-1">Awaiting review</p>
                </div>
                <div className="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center">
                  <Clock className="h-6 w-6 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="active" className="space-y-8">
          <TabsList className="grid w-full grid-cols-3 h-12">
            <TabsTrigger value="active" className="font-medium">
              Active Assignments
            </TabsTrigger>
            <TabsTrigger value="completed" className="font-medium">
              Completed
            </TabsTrigger>
            <TabsTrigger value="all" className="font-medium">
              All Assignments
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="space-y-8">
            {judgeAssignments.filter((j) => j.hackathon?.status === 'ONGOING' || j.hackathon?.status === 'JUDGING')
              .length === 0 ? (
              <Card className="border-2 border-dashed border-border">
                <CardContent className="text-center py-16">
                  <div className="w-16 h-16 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Star className="h-8 w-8 text-amber-600" />
                  </div>
                  <h3 className="font-playfair font-semibold text-2xl text-foreground mb-3">No Active Assignments</h3>
                  <p className="text-muted-foreground mb-8 max-w-md mx-auto">
                    You'll see your judging assignments here when hackathons enter the evaluation phase. Check back
                    soon!
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {judgeAssignments
                  .filter((j) => j.hackathon?.status === 'ONGOING' || j.hackathon?.status === 'JUDGING')
                  .map((assignment) => (
                    <Card key={assignment.id} className="hover:shadow-lg transition-all duration-200 border-2">
                      <CardHeader className="pb-4">
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex gap-2">
                            <Badge
                              variant={assignment.hackathon?.mode === 'HIRING' ? "default" : "secondary"}
                              className="flex items-center gap-1 px-2 py-1"
                            >
                              {assignment.hackathon?.mode === 'HIRING' ? (
                                <Briefcase className="h-3 w-3" />
                              ) : (
                                <Trophy className="h-3 w-3" />
                              )}
                              {assignment.hackathon?.mode === 'HIRING' ? "Hiring" : "Innovation"}
                            </Badge>
                            <Badge
                              className={cn(
                                "px-2 py-1 border text-xs",
                                getStatusColor(assignment.hackathon?.status || ""),
                              )}
                            >
                              {assignment.hackathon?.status}
                            </Badge>
                          </div>
                          {assignment.hackathon?.status === 'JUDGING' && (
                            <Badge className="bg-amber-100 text-amber-800 border-amber-200 text-xs">
                              <Clock className="h-3 w-3 mr-1" />
                              Judging Phase
                            </Badge>
                          )}
                        </div>
                        <CardTitle className="text-xl line-clamp-2 font-playfair">
                          {assignment.hackathon?.title}
                        </CardTitle>
                        <CardDescription className="line-clamp-2">{assignment.hackathon?.description}</CardDescription>
                      </CardHeader>

                      <CardContent className="space-y-4">
                        {/* Progress Bar for Judging */}
                        {assignment.hackathon?.status === 'JUDGING' && (
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground">Judging Progress</span>
                              <span className="font-medium">{getJudgingProgress(assignment)}%</span>
                            </div>
                            <Progress value={getJudgingProgress(assignment)} className="h-2" />
                          </div>
                        )}

                        {/* Stats Grid */}
                        <div className="grid grid-cols-2 gap-3">
                          <div className="text-center p-3 bg-accent/5 rounded-lg border">
                            <div className="text-lg font-bold text-foreground">
                              {stats.activeHackathons}
                            </div>
                            <div className="text-xs text-muted-foreground">Submissions</div>
                          </div>
                          <div className="text-center p-3 bg-accent/5 rounded-lg border">
                            <div className="text-lg font-bold text-foreground">
                              {stats.activeHackathons}
                            </div>
                            <div className="text-xs text-muted-foreground">Participants</div>
                          </div>
                        </div>

                        {/* Expertise Areas */}
                        {assignment.expertiseAreas && assignment.expertiseAreas.length > 0 && (
                          <div className="space-y-2">
                            <p className="text-sm font-medium text-muted-foreground">Your Expertise</p>
                            <div className="flex flex-wrap gap-1">
                              {assignment.expertiseAreas?.map((area: string, index: number) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                  {area}
                                </Badge>
                              ))}
                              {assignment.expertiseAreas.length > 3 && (
                                <Badge variant="outline" className="text-xs">
                                  +{assignment.expertiseAreas.length - 3}
                                </Badge>
                              )}
                            </div>
                            {assignment.expertiseAreas.length > 2 ? (
                              `${assignment.expertiseAreas[0]}, ${assignment.expertiseAreas[1]} +${
                                assignment.expertiseAreas.length - 2
                              } more`
                            ) : (
                              assignment.expertiseAreas?.join(", ") || "N/A"
                            )}
                          </div>
                        )}

                        {/* Timeline */}
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Calendar className="h-3 w-3" />
                            <span>Assigned: {formatDate(assignment.assignedAt)}</span>
                          </div>
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            <span>Ends: {formatDate(assignment.hackathon?.endDate)}</span>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-2 pt-2">
                          <Button asChild size="sm" variant="outline" className="flex-1 bg-transparent">
                            <Link href={`/hackathons/${assignment.hackathon?.id}`}>View Details</Link>
                          </Button>
                          {assignment.hackathon?.status === 'JUDGING' && (
                            <Button
                              asChild
                              size="sm"
                              className="flex-1 bg-gradient-to-r from-amber-500 to-orange-600 hover:opacity-90"
                            >
                              <Link href={`/judge/hackathons/${assignment.hackathon?.id}`}>
                                <Star className="mr-1 h-3 w-3" />
                                Start Judging
                              </Link>
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="completed" className="space-y-8">
            {judgeAssignments.filter((j) => j.hackathon?.status === 'COMPLETED').length === 0 ? (
              <Card className="border-2 border-dashed border-border">
                <CardContent className="text-center py-16">
                  <div className="w-16 h-16 bg-purple-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Award className="h-8 w-8 text-purple-600" />
                  </div>
                  <h3 className="font-playfair font-semibold text-2xl text-foreground mb-3">
                    No Completed Assignments
                  </h3>
                  <p className="text-muted-foreground mb-8 max-w-md mx-auto">
                    Your completed judging assignments will appear here once hackathons conclude.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {judgeAssignments
                  .filter((j) => j.hackathon?.status === 'COMPLETED')
                  .map((assignment) => (
                    <Card key={assignment.id} className="hover:shadow-lg transition-all duration-200 border-2">
                      <CardHeader>
                        <div className="flex justify-between items-start mb-2">
                          <Badge
                            variant={assignment.hackathon?.mode === 'HIRING' ? "default" : "secondary"}
                            className="flex items-center gap-1"
                          >
                            {assignment.hackathon?.mode === 'HIRING' ? (
                              <Briefcase className="h-3 w-3" />
                            ) : (
                              <Trophy className="h-3 w-3" />
                            )}
                            {assignment.hackathon?.mode === 'HIRING' ? "Hiring" : "Innovation"}
                          </Badge>
                          <Badge className="bg-purple-50 text-purple-700 border-purple-200">Completed</Badge>
                        </div>
                        <CardTitle className="text-xl line-clamp-2 font-playfair">
                          {assignment.hackathon?.title}
                        </CardTitle>
                      </CardHeader>

                      <CardContent>
                        <div className="space-y-2 text-sm text-muted-foreground mb-4">
                          <div className="flex justify-between">
                            <span>Completed:</span>
                            <span className="font-medium">{user?.fullName || 'User'}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Submissions Judged:</span>
                            <span className="font-medium">{assignment.hackathon?.totalSubmissions}</span>
                          </div>
                        </div>

                        <Button asChild size="sm" variant="outline" className="w-full bg-transparent">
                          <Link href={`/hackathons/${assignment.hackathon?.id}`}>
                            <Award className="mr-2 h-4 w-4" />
                            View Results
                          </Link>
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="all" className="space-y-8">
            {judgeAssignments.length === 0 ? (
              <Card className="border-2 border-dashed border-border">
                <CardContent className="text-center py-16">
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <FileText className="h-8 w-8 text-slate-600" />
                  </div>
                  <h3 className="font-playfair font-semibold text-2xl text-foreground mb-3">No Assignments Yet</h3>
                  <p className="text-muted-foreground mb-8 max-w-md mx-auto">
                    You'll see your judging assignments here when organizers invite you to evaluate hackathons.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {judgeAssignments.map((assignment) => (
                  <Card key={assignment.id} className="border-2 hover:shadow-lg transition-all duration-200">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-3">
                            <Badge
                              variant={assignment.hackathon?.mode === 'HIRING' ? "default" : "secondary"}
                              className="flex items-center gap-1"
                            >
                              {assignment.hackathon?.mode === 'HIRING' ? (
                                <Briefcase className="h-3 w-3" />
                              ) : (
                                <Trophy className="h-3 w-3" />
                              )}
                              {assignment.hackathon?.mode === 'HIRING' ? "Hiring" : "Innovation"}
                            </Badge>
                            <Badge className={cn("border text-xs", getStatusColor(assignment.hackathon?.status || ""))}>
                              {assignment.hackathon?.status}
                            </Badge>
                          </div>
                          <h3 className="font-playfair text-xl font-semibold mb-2">{assignment.hackathon?.title}</h3>
                          <p className="text-muted-foreground mb-3">{assignment.hackathon?.description}</p>
                          <div className="flex items-center gap-6 text-sm text-muted-foreground">
                            <span>Assigned: {formatDate(assignment.assignedAt)}</span>
                            <span>Submissions: {assignment.hackathon?.totalSubmissions}</span>
                            <span>Participants: {assignment.hackathon?.totalParticipants}</span>
                          </div>
                          {assignment.expertiseAreas && assignment.expertiseAreas.length > 0 && (
                            <div className="mt-3">
                              <div className="flex flex-wrap gap-1">
                                {assignment.expertiseAreas.map((area: string, index: number) => (
                                  <Badge key={index} variant="outline" className="text-xs">
                                    {area}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Button asChild size="sm" variant="outline" className="bg-transparent">
                            <Link href={`/hackathons/${assignment.hackathon?.id}`}>View</Link>
                          </Button>
                          {assignment.hackathon?.status === 'JUDGING' && (
                            <Button
                              asChild
                              size="sm"
                              className="bg-gradient-to-r from-amber-500 to-orange-600 hover:opacity-90"
                            >
                              <Link href={`/judge/hackathons/${assignment.hackathon?.id}`}>
                                <Star className="mr-1 h-3 w-3" />
                                Judge
                              </Link>
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
