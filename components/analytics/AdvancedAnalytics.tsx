"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Area,
  AreaChart
} from 'recharts'
import {
  TrendingUp,
  Users,
  Trophy,
  Target,
  Calendar,
  Download,
  Filter,
  RefreshCw,
  BarChart3,
  PieChart as PieChartIcon,
  Activity,
  Award,
  Clock,
  MapPin,
  GraduationCap
} from 'lucide-react'
import { toast } from 'sonner'

interface AdvancedAnalyticsProps {
  hackathonId: number
  hackathon?: any
}

const COLORS = ['#2563eb', '#7c3aed', '#dc2626', '#ea580c', '#16a34a', '#0891b2', '#c2410c']

export function AdvancedAnalytics({ hackathonId, hackathon }: AdvancedAnalyticsProps) {
  const [analytics, setAnalytics] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState('all')

  useEffect(() => {
    fetchAnalytics()
  }, [hackathonId, timeRange])

  const fetchAnalytics = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/organizer/hackathons/${hackathonId}/analytics?range=${timeRange}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      
      const data = await response.json()
      if (data.success) {
        setAnalytics(data.data)
      } else {
        toast.error(data.error || 'Failed to fetch analytics')
      }
    } catch (error) {
      console.error('Error fetching analytics:', error)
      toast.error('Failed to fetch analytics')
    } finally {
      setLoading(false)
    }
  }

  const exportReport = async (format: 'csv' | 'pdf') => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/organizer/hackathons/${hackathonId}/export-report?format=${format}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `hackathon_analytics_${new Date().toISOString().split('T')[0]}.${format}`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
        toast.success(`Analytics report exported as ${format.toUpperCase()}`)
      } else {
        toast.error('Failed to export report')
      }
    } catch (error) {
      console.error('Error exporting report:', error)
      toast.error('Failed to export report')
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-muted rounded w-1/2 mb-2"></div>
                <div className="h-8 bg-muted rounded w-1/3"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (!analytics) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No Analytics Data</h3>
          <p className="text-muted-foreground">Analytics data will be available once participants start registering.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header with Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div>
          <h2 className="text-2xl font-bold">Advanced Analytics</h2>
          <p className="text-muted-foreground">Comprehensive insights into your hackathon performance</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => fetchAnalytics()}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
          <Button variant="outline" onClick={() => exportReport('csv')}>
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
          <Button variant="outline" onClick={() => exportReport('pdf')}>
            <Download className="mr-2 h-4 w-4" />
            Export PDF
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Registration Rate</p>
                <p className="text-3xl font-bold">
                  {analytics.registration_stats?.reduce((sum: number, stat: any) => sum + stat._count.status, 0) || 0}
                </p>
                <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  Total registrations
                </p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Team Formation</p>
                <p className="text-3xl font-bold">
                  {analytics.team_size_distribution?.reduce((sum: number, team: any) => sum + Number(team.count), 0) || 0}
                </p>
                <p className="text-xs text-purple-600 mt-1 flex items-center gap-1">
                  <Trophy className="h-3 w-3" />
                  Teams formed
                </p>
              </div>
              <Trophy className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Engagement Score</p>
                <p className="text-3xl font-bold">
                  {Math.round(
                    (analytics.registration_stats?.find((s: any) => s.status === 'APPROVED')?._count.status || 0) /
                    Math.max(analytics.registration_stats?.reduce((sum: number, stat: any) => sum + stat._count.status, 0) || 1, 1) * 100
                  )}%
                </p>
                <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1">
                  <Target className="h-3 w-3" />
                  Approval rate
                </p>
              </div>
              <Target className="h-8 w-8 text-emerald-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Submission Rate</p>
                <p className="text-3xl font-bold">
                  {hackathon?.totalSubmissions || 0}
                </p>
                <p className="text-xs text-orange-600 mt-1 flex items-center gap-1">
                  <Award className="h-3 w-3" />
                  Projects submitted
                </p>
              </div>
              <Award className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics */}
      <Tabs defaultValue="registrations" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="registrations">Registrations</TabsTrigger>
          <TabsTrigger value="demographics">Demographics</TabsTrigger>
          <TabsTrigger value="engagement">Engagement</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
        </TabsList>

        <TabsContent value="registrations" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Registration Status Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>Registration Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analytics.registration_stats?.map((stat: any, index: number) => {
                    const total = analytics.registration_stats.reduce((sum: number, s: any) => sum + s._count.status, 0)
                    const percentage = total > 0 ? Math.round((stat._count.status / total) * 100) : 0
                    
                    return (
                      <div key={stat.status} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="capitalize font-medium">{stat.status.toLowerCase()}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">{percentage}%</span>
                            <Badge variant="outline">{stat._count.status}</Badge>
                          </div>
                        </div>
                        <Progress value={percentage} className="h-2" />
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Daily Registration Trend */}
            <Card>
              <CardHeader>
                <CardTitle>Registration Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={analytics.daily_registrations}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="date" 
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip 
                      labelFormatter={(value) => new Date(value).toLocaleDateString()}
                      formatter={(value) => [value, 'Registrations']}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="count" 
                      stroke="#2563eb" 
                      fill="#2563eb" 
                      fillOpacity={0.1}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="demographics" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* University Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="h-5 w-5" />
                  University Distribution
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analytics.university_distribution?.slice(0, 8)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="university" 
                      tick={{ fontSize: 10 }}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="_count.university" fill="#7c3aed" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Experience Level Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Experience Levels</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={analytics.experience_distribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ experienceLevel, percent }) => 
                        `${experienceLevel} ${(percent * 100).toFixed(0)}%`
                      }
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="_count.experienceLevel"
                    >
                      {analytics.experience_distribution?.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Skills Heatmap */}
          <Card>
            <CardHeader>
              <CardTitle>Popular Skills</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {analytics.skill_distribution?.slice(0, 12).map((skill: any, index: number) => {
                  const maxCount = Math.max(...analytics.skill_distribution.map((s: any) => Number(s.count)))
                  const intensity = (Number(skill.count) / maxCount) * 100
                  
                  return (
                    <div 
                      key={index}
                      className="p-3 border rounded-lg text-center"
                      style={{ 
                        backgroundColor: `hsl(220, 70%, ${100 - (intensity * 0.3)}%)`,
                        borderColor: `hsl(220, 70%, ${90 - (intensity * 0.2)}%)`
                      }}
                    >
                      <div className="font-medium text-sm">{skill.skill}</div>
                      <div className="text-xs text-muted-foreground">{skill.count} participants</div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="engagement" className="space-y-6">
          {/* Engagement Funnel */}
          <Card>
            <CardHeader>
              <CardTitle>Engagement Funnel</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { label: 'Page Views', value: 1250, color: 'bg-blue-500' },
                  { label: 'Started Registration', value: 450, color: 'bg-purple-500' },
                  { label: 'Completed Registration', value: 320, color: 'bg-green-500' },
                  { label: 'Formed Teams', value: 180, color: 'bg-orange-500' },
                  { label: 'Submitted Projects', value: 85, color: 'bg-red-500' }
                ].map((stage, index) => {
                  const percentage = index === 0 ? 100 : Math.round((stage.value / 1250) * 100)
                  
                  return (
                    <div key={stage.label} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">{stage.label}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">{percentage}%</span>
                          <Badge variant="outline">{stage.value}</Badge>
                        </div>
                      </div>
                      <div className="relative">
                        <div className="w-full bg-muted rounded-full h-3">
                          <div 
                            className={`${stage.color} h-3 rounded-full transition-all duration-500`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Team Formation Analysis */}
          <Card>
            <CardHeader>
              <CardTitle>Team Formation Patterns</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analytics.team_size_distribution}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="team_size" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#16a34a" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          {/* Performance Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold text-blue-600 mb-2">
                  {Math.round(((hackathon?.totalSubmissions || 0) / Math.max(hackathon?.totalParticipants || 1, 1)) * 100)}%
                </div>
                <p className="text-sm font-medium text-muted-foreground">Submission Rate</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {hackathon?.totalSubmissions || 0} of {hackathon?.totalParticipants || 0} participants
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold text-purple-600 mb-2">
                  {analytics.team_size_distribution ? 
                    Math.round(analytics.team_size_distribution.reduce((sum: number, team: any) => 
                      sum + (Number(team.count) * parseInt(team.team_size.split(' ')[0] || '1')), 0
                    ) / analytics.team_size_distribution.reduce((sum: number, team: any) => sum + Number(team.count), 0)) : 0
                  }
                </div>
                <p className="text-sm font-medium text-muted-foreground">Avg Team Size</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Across all teams
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold text-green-600 mb-2">
                  {analytics.skill_distribution?.length || 0}
                </div>
                <p className="text-sm font-medium text-muted-foreground">Unique Skills</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Represented in teams
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Skill Diversity Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Skill Diversity</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={analytics.skill_distribution?.slice(0, 15)} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" tick={{ fontSize: 12 }} />
                  <YAxis 
                    type="category" 
                    dataKey="skill" 
                    tick={{ fontSize: 10 }}
                    width={100}
                  />
                  <Tooltip />
                  <Bar dataKey="count" fill="#0891b2" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="timeline" className="space-y-6">
          {/* Event Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Event Timeline & Milestones
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {[
                  {
                    date: hackathon?.createdAt,
                    title: 'Hackathon Created',
                    description: 'Event was created and configured',
                    status: 'completed'
                  },
                  {
                    date: hackathon?.registrationDeadline,
                    title: 'Registration Deadline',
                    description: 'Last day for participant registration',
                    status: new Date() > new Date(hackathon?.registrationDeadline || '') ? 'completed' : 'upcoming'
                  },
                  {
                    date: hackathon?.startDate,
                    title: 'Hackathon Begins',
                    description: 'Official start of the coding period',
                    status: new Date() > new Date(hackathon?.startDate || '') ? 'completed' : 'upcoming'
                  },
                  {
                    date: hackathon?.submissionDeadline,
                    title: 'Submission Deadline',
                    description: 'Final deadline for project submissions',
                    status: new Date() > new Date(hackathon?.submissionDeadline || '') ? 'completed' : 'upcoming'
                  },
                  {
                    date: hackathon?.endDate,
                    title: 'Hackathon Ends',
                    description: 'Event conclusion and judging begins',
                    status: new Date() > new Date(hackathon?.endDate || '') ? 'completed' : 'upcoming'
                  }
                ].map((milestone, index) => (
                  <div key={index} className="flex items-start gap-4">
                    <div className={cn(
                      "w-4 h-4 rounded-full border-2 mt-1",
                      milestone.status === 'completed' 
                        ? "bg-green-500 border-green-500" 
                        : "bg-white border-muted-foreground"
                    )}>
                      {milestone.status === 'completed' && (
                        <div className="w-full h-full flex items-center justify-center">
                          <div className="w-2 h-2 bg-white rounded-full" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium">{milestone.title}</h4>
                        <Badge 
                          variant={milestone.status === 'completed' ? 'default' : 'outline'}
                          className="text-xs"
                        >
                          {milestone.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-1">{milestone.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {milestone.date ? new Date(milestone.date).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        }) : 'Date not set'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}