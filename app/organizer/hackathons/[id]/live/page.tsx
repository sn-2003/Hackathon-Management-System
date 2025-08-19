"use client"

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { useAuth } from '@/components/auth/AuthProvider'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { RealtimeUpdates } from '@/components/realtime/RealtimeUpdates'
import { TeamChat } from '@/components/chat/TeamChat'
import { AdvancedAnalytics } from '@/components/analytics/AdvancedAnalytics'
import { 
  Activity, 
  Users, 
  Trophy, 
  MessageSquare, 
  BarChart3,
  Clock,
  CheckCircle,
  AlertCircle,
  Send,
  Megaphone,
  Eye,
  TrendingUp
} from 'lucide-react'
import { toast } from 'sonner'

export default function LiveDashboardPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const [hackathon, setHackathon] = useState<any>(null)
  const [liveStats, setLiveStats] = useState({
    activeParticipants: 0,
    onlineTeams: 0,
    recentSubmissions: 0,
    chatMessages: 0
  })
  const [recentActivity, setRecentActivity] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (id) {
      fetchHackathonData()
      fetchLiveStats()
      
      // Set up real-time updates
      const interval = setInterval(fetchLiveStats, 30000) // Update every 30 seconds
      return () => clearInterval(interval)
    }
  }, [id])

  const fetchHackathonData = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/hackathons/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      
      const data = await response.json()
      if (data.success) {
        setHackathon(data.data)
      }
    } catch (error) {
      console.error('Error fetching hackathon:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchLiveStats = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/organizer/hackathons/${id}/live-stats`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      
      const data = await response.json()
      if (data.success) {
        setLiveStats(data.data.stats)
        setRecentActivity(data.data.activity)
      }
    } catch (error) {
      console.error('Error fetching live stats:', error)
    }
  }

  const sendQuickAnnouncement = async (message: string, priority: string = 'NORMAL') => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/organizer/hackathons/${id}/announcements`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title: 'Quick Update',
          content: message,
          priority
        })
      })

      const data = await response.json()
      if (data.success) {
        toast.success('Announcement sent!')
      } else {
        toast.error('Failed to send announcement')
      }
    } catch (error) {
      toast.error('Failed to send announcement')
    }
  }

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container max-w-7xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-muted rounded w-1/4"></div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-24 bg-muted rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Live Dashboard</h1>
            <p className="text-muted-foreground">{hackathon?.title}</p>
          </div>
          <div className="flex items-center gap-4">
            <RealtimeUpdates hackathonId={parseInt(id as string)} />
            <Badge className="bg-green-100 text-green-800 flex items-center gap-1">
              <Activity className="h-3 w-3" />
              Live
            </Badge>
          </div>
        </div>

        {/* Live Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Active Participants</p>
                  <p className="text-3xl font-bold text-green-600">{liveStats.activeParticipants}</p>
                  <p className="text-xs text-muted-foreground mt-1">Currently online</p>
                </div>
                <Users className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Active Teams</p>
                  <p className="text-3xl font-bold text-blue-600">{liveStats.onlineTeams}</p>
                  <p className="text-xs text-muted-foreground mt-1">Teams working</p>
                </div>
                <Trophy className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Recent Submissions</p>
                  <p className="text-3xl font-bold text-purple-600">{liveStats.recentSubmissions}</p>
                  <p className="text-xs text-muted-foreground mt-1">Last 24 hours</p>
                </div>
                <CheckCircle className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Chat Activity</p>
                  <p className="text-3xl font-bold text-orange-600">{liveStats.chatMessages}</p>
                  <p className="text-xs text-muted-foreground mt-1">Messages today</p>
                </div>
                <MessageSquare className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="activity" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="activity">Live Activity</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="communication">Communication</TabsTrigger>
            <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
          </TabsList>

          <TabsContent value="activity" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Activity Feed */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    Recent Activity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {recentActivity.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <Activity className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p>No recent activity</p>
                      </div>
                    ) : (
                      recentActivity.map((activity, index) => (
                        <div key={index} className="flex items-start gap-3 p-3 border rounded-lg">
                          <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                            {activity.type === 'registration' && <Users className="h-4 w-4 text-blue-600" />}
                            {activity.type === 'submission' && <Trophy className="h-4 w-4 text-green-600" />}
                            {activity.type === 'team_formed' && <Users className="h-4 w-4 text-purple-600" />}
                            {activity.type === 'message' && <MessageSquare className="h-4 w-4 text-orange-600" />}
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-sm">{activity.title}</p>
                            <p className="text-xs text-muted-foreground">{activity.description}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {formatTime(activity.timestamp)}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button 
                    className="w-full justify-start" 
                    variant="outline"
                    onClick={() => sendQuickAnnouncement("Keep up the great work! Remember to submit your projects before the deadline.")}
                  >
                    <Megaphone className="mr-2 h-4 w-4" />
                    Send Encouragement
                  </Button>
                  
                  <Button 
                    className="w-full justify-start" 
                    variant="outline"
                    onClick={() => sendQuickAnnouncement("Submission deadline is approaching. Make sure to finalize your projects!", "HIGH")}
                  >
                    <Clock className="mr-2 h-4 w-4" />
                    Deadline Reminder
                  </Button>
                  
                  <Button 
                    className="w-full justify-start" 
                    variant="outline"
                    onClick={() => sendQuickAnnouncement("Technical support is available in the help channel. Don't hesitate to ask questions!")}
                  >
                    <AlertCircle className="mr-2 h-4 w-4" />
                    Tech Support Notice
                  </Button>
                  
                  <Button 
                    className="w-full justify-start" 
                    variant="outline"
                    onClick={() => window.open(`/hackathons/${id}`, '_blank')}
                  >
                    <Eye className="mr-2 h-4 w-4" />
                    View Public Page
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <AdvancedAnalytics hackathonId={parseInt(id as string)} hackathon={hackathon} />
          </TabsContent>

          <TabsContent value="communication" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Broadcast Message */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Megaphone className="h-5 w-5" />
                    Broadcast Message
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Quick Messages</label>
                      <div className="grid grid-cols-1 gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => sendQuickAnnouncement("Great progress everyone! Keep up the excellent work.")}
                        >
                          Encouragement
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => sendQuickAnnouncement("Reminder: Submission deadline is in 24 hours!", "HIGH")}
                        >
                          Deadline Warning
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => sendQuickAnnouncement("Lunch break! Food is available in the main hall.", "NORMAL")}
                        >
                          Break Announcement
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Communication Stats */}
              <Card>
                <CardHeader>
                  <CardTitle>Communication Stats</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Announcements Sent</span>
                      <Badge variant="outline">12</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Email Open Rate</span>
                      <Badge variant="outline">78%</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Active Chat Rooms</span>
                      <Badge variant="outline">24</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Support Tickets</span>
                      <Badge variant="outline">3</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="monitoring" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* System Health */}
              <Card>
                <CardHeader>
                  <CardTitle>System Health</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Platform Status</span>
                      <Badge className="bg-green-100 text-green-800">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Operational
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">WebSocket Connections</span>
                      <Badge variant="outline">156 active</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">File Upload Status</span>
                      <Badge className="bg-green-100 text-green-800">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Working
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Email Service</span>
                      <Badge className="bg-green-100 text-green-800">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Active
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Performance Metrics */}
              <Card>
                <CardHeader>
                  <CardTitle>Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Server Response Time</span>
                        <span>245ms</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div className="bg-green-500 h-2 rounded-full" style={{ width: '85%' }}></div>
                      </div>
                    </div>
                    
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Database Performance</span>
                        <span>Good</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div className="bg-blue-500 h-2 rounded-full" style={{ width: '92%' }}></div>
                      </div>
                    </div>
                    
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>File Storage</span>
                        <span>78% used</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div className="bg-orange-500 h-2 rounded-full" style={{ width: '78%' }}></div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Stats */}
              <Card>
                <CardHeader>
                  <CardTitle>Today's Highlights</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-center p-3 bg-primary/5 rounded-lg">
                      <div className="text-2xl font-bold text-primary">24</div>
                      <div className="text-sm text-muted-foreground">New Registrations</div>
                    </div>
                    
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">8</div>
                      <div className="text-sm text-muted-foreground">Projects Submitted</div>
                    </div>
                    
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">156</div>
                      <div className="text-sm text-muted-foreground">Chat Messages</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}