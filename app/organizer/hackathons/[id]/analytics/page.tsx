'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '@/components/auth/AuthProvider';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import {
  BarChart3,
  TrendingUp,
  Users,
  Calendar,
  Download,
  PieChart,
  Target,
  CheckCircle,
  AlertTriangle,
  Award,
  Clock,
  MapPin,
  GraduationCap,
  Code
} from 'lucide-react';
import { toast } from 'sonner';

export default function AnalyticsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchAnalytics();
    }
  }, [id]);

  const fetchAnalytics = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/organizer/hackathons/${id}/analytics`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      const data = await response.json();
      if (data.success) {
        setAnalytics(data.data);
      } else {
        toast.error(data.error || 'Failed to fetch analytics');
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
      toast.error('Failed to fetch analytics');
    } finally {
      setLoading(false);
    }
  };

  const exportAnalytics = async (type: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/organizer/hackathons/${id}/export?type=${type}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${type}_export_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        toast.success(`${type} data exported successfully`);
      } else {
        toast.error(`Failed to export ${type} data`);
      }
    } catch (error) {
      console.error(`Error exporting ${type}:`, error);
      toast.error(`Failed to export ${type} data`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white p-6 rounded-lg">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                  <div className="h-20 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Analytics Not Available</h1>
            <p className="text-gray-600">Unable to load analytics data for this hackathon.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
            <p className="text-gray-600">Detailed insights into your hackathon performance</p>
          </div>
          <div className="flex gap-3">
            <Button onClick={() => exportAnalytics('participants')} variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Export Participants
            </Button>
            <Button onClick={() => exportAnalytics('teams')} variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Export Teams
            </Button>
            <Button onClick={() => exportAnalytics('submissions')} variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Export Submissions
            </Button>
          </div>
        </div>

        <Tabs defaultValue="overview" className="space-y-8">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="registrations">Registrations</TabsTrigger>
            <TabsTrigger value="demographics">Demographics</TabsTrigger>
            <TabsTrigger value="engagement">Engagement</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Registration Status Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {analytics.registration_stats.map((stat: any) => (
                <Card key={stat.status}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600 capitalize">{stat.status} Registrations</p>
                        <p className="text-3xl font-bold text-gray-900">{stat._count.status}</p>
                      </div>
                      {stat.status === 'APPROVED' && <CheckCircle className="h-8 w-8 text-green-600" />}
                      {stat.status === 'PENDING' && <Clock className="h-8 w-8 text-yellow-600" />}
                      {stat.status === 'REJECTED' && <AlertTriangle className="h-8 w-8 text-red-600" />}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Daily Registrations Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Registration Timeline
                </CardTitle>
                <CardDescription>Daily registration counts over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analytics.daily_registrations.map((day: any, index: number) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">
                        {new Date(day.date).toLocaleDateString()}
                      </span>
                      <div className="flex items-center gap-3 flex-1 mx-4">
                        <Progress 
                          value={(Number(day.count) / Math.max(...analytics.daily_registrations.map((d: any) => Number(d.count)))) * 100} 
                          className="flex-1" 
                        />
                        <span className="text-sm font-medium w-8 text-right">{day.count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="registrations" className="space-y-6">
            {/* Team Size Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Team Size Distribution
                </CardTitle>
                <CardDescription>How participants are organizing into teams</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analytics.team_size_distribution.map((size: any, index: number) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">{size.team_size}</span>
                      <div className="flex items-center gap-3 flex-1 mx-4">
                        <Progress 
                          value={(Number(size.count) / Math.max(...analytics.team_size_distribution.map((s: any) => Number(s.count)))) * 100} 
                          className="flex-1" 
                        />
                        <span className="text-sm font-medium w-8 text-right">{size.count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="demographics" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* University Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <GraduationCap className="h-5 w-5" />
                    Top Universities
                  </CardTitle>
                  <CardDescription>Participant distribution by university</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {analytics.university_distribution.slice(0, 8).map((uni: any, index: number) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-sm text-gray-600 truncate flex-1">
                          {uni.university || 'Not specified'}
                        </span>
                        <div className="flex items-center gap-3 ml-4">
                          <Progress 
                            value={(uni._count.university / Math.max(...analytics.university_distribution.map((u: any) => u._count.university))) * 100} 
                            className="w-20" 
                          />
                          <span className="text-sm font-medium w-6 text-right">{uni._count.university}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Experience Level Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Experience Levels
                  </CardTitle>
                  <CardDescription>Participant skill level breakdown</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {analytics.experience_distribution.map((exp: any, index: number) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-sm text-gray-600 capitalize">
                          {exp.experienceLevel || 'Not specified'}
                        </span>
                        <div className="flex items-center gap-3">
                          <Progress 
                            value={(exp._count.experienceLevel / Math.max(...analytics.experience_distribution.map((e: any) => e._count.experienceLevel))) * 100} 
                            className="w-20" 
                          />
                          <span className="text-sm font-medium w-6 text-right">{exp._count.experienceLevel}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Skills Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Code className="h-5 w-5" />
                  Popular Skills
                </CardTitle>
                <CardDescription>Most common skills among participants</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {analytics.skill_distribution.map((skill: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <span className="text-sm font-medium">{skill.skill}</span>
                      <div className="flex items-center gap-3">
                        <Progress 
                          value={(Number(skill.count) / Math.max(...analytics.skill_distribution.map((s: any) => Number(s.count)))) * 100} 
                          className="w-16" 
                        />
                        <span className="text-sm text-gray-600 w-6 text-right">{skill.count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="engagement" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Registration Rate</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {analytics.registration_stats.reduce((sum: number, stat: any) => sum + stat._count.status, 0)}
                      </p>
                      <p className="text-xs text-green-600 mt-1">Total registrations</p>
                    </div>
                    <Users className="h-8 w-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Approval Rate</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {analytics.registration_stats.find((s: any) => s.status === 'APPROVED')?._count.status || 0}
                      </p>
                      <p className="text-xs text-green-600 mt-1">Approved participants</p>
                    </div>
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Team Formation</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {analytics.team_size_distribution.reduce((sum: number, team: any) => sum + Number(team.count), 0)}
                      </p>
                      <p className="text-xs text-blue-600 mt-1">Teams formed</p>
                    </div>
                    <Target className="h-8 w-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Engagement Score</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {Math.round(
                          (analytics.registration_stats.find((s: any) => s.status === 'APPROVED')?._count.status || 0) /
                          Math.max(analytics.registration_stats.reduce((sum: number, stat: any) => sum + stat._count.status, 0), 1) * 100
                        )}%
                      </p>
                      <p className="text-xs text-orange-600 mt-1">Approval rate</p>
                    </div>
                    <Award className="h-8 w-8 text-orange-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Detailed Engagement Metrics */}
            <Card>
              <CardHeader>
                <CardTitle>Engagement Metrics</CardTitle>
                <CardDescription>Detailed breakdown of participant engagement</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="font-medium text-gray-900">Registration Funnel</h4>
                    {analytics.registration_stats.map((stat: any) => {
                      const total = analytics.registration_stats.reduce((sum: number, s: any) => sum + s._count.status, 0);
                      const percentage = total > 0 ? Math.round((stat._count.status / total) * 100) : 0;
                      
                      return (
                        <div key={stat.status} className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="capitalize">{stat.status.toLowerCase()}</span>
                            <span>{percentage}% ({stat._count.status})</span>
                          </div>
                          <Progress value={percentage} className="h-2" />
                        </div>
                      );
                    })}
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-medium text-gray-900">Team Formation Progress</h4>
                    {analytics.team_size_distribution.map((team: any, index: number) => {
                      const total = analytics.team_size_distribution.reduce((sum: number, t: any) => sum + Number(t.count), 0);
                      const percentage = total > 0 ? Math.round((Number(team.count) / total) * 100) : 0;
                      
                      return (
                        <div key={index} className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>{team.team_size}</span>
                            <span>{percentage}% ({team.count})</span>
                          </div>
                          <Progress value={percentage} className="h-2" />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}