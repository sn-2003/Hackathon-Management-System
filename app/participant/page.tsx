'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Calendar,
  Users,
  Trophy,
  Briefcase,
  Clock,
  CheckCircle,
  AlertCircle,
  FileText,
  Target,
  Award,
} from 'lucide-react';
import { Registration, Hackathon } from '@/lib/types';

export default function ParticipantDashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [stats, setStats] = useState({
    total_registrations: 0,
    active_hackathons: 0,
    completed_hackathons: 0,
    pending_submissions: 0,
  });
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!loading) {
      if (!user || user.role !== 'PARTICIPANT') {
        router.push('/');
        return;
      }
      fetchDashboardData();
    }
  }, [user, loading, router]);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      
      // Fetch registrations
      const registrationsResponse = await fetch('/api/participant/registrations', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const registrationsData = await registrationsResponse.json();
      
      if (registrationsData.success) {
        setRegistrations(registrationsData.data);
        
        // Calculate stats
        const activeHackathons = registrationsData.data.filter((r: Registration) => 
          r.hackathon?.status === 'PUBLISHED' || r.hackathon?.status === 'ONGOING'
        ).length;
        
        const completedHackathons = registrationsData.data.filter((r: Registration) => 
          r.hackathon?.status === 'COMPLETED'
        ).length;
        
        setStats({
          total_registrations: registrationsData.data.length,
          active_hackathons: activeHackathons,
          completed_hackathons: completedHackathons,
          pending_submissions: 0, // TODO: Calculate based on submissions
        });
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'APPROVED': return 'bg-green-100 text-green-800';
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'REJECTED': return 'bg-red-100 text-red-800';
      case 'REGISTERED': return 'bg-blue-100 text-blue-800';
      case 'CHECKED_IN': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getHackathonStatusColor = (status: string) => {
    switch (status) {
      case 'PUBLISHED': return 'bg-green-100 text-green-800';
      case 'ONGOING': return 'bg-blue-100 text-blue-800';
      case 'JUDGING': return 'bg-yellow-100 text-yellow-800';
      case 'COMPLETED': return 'bg-purple-100 text-purple-800';
      case 'CANCELLED': return 'bg-red-100 text-red-800';
      case 'DRAFT': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (date: string | Date | null | undefined) => {
    if (!date) return 'N/A';
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    if (isNaN(dateObj.getTime())) return 'Invalid date';
    
    return dateObj.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading || loadingData) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-white p-6 rounded-lg">
                  <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                  <div className="h-8 bg-gray-200 rounded w-1/3"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
          <div className="flex-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mobile-text-lg">Participant Dashboard</h1>
            <p className="text-lg sm:text-2xl font-semibold mobile-text-base">Welcome back, {user?.fullName}</p>
          </div>
          <Button asChild size="lg" className="touch-target w-full sm:w-auto">
            <Link href="/hackathons">
              <Trophy className="mr-2 h-5 w-5" />
              Browse Hackathons
            </Link>
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
          <Card>
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-gray-600 mobile-text-base truncate">Total Registrations</p>
                  <p className="text-xl sm:text-3xl font-bold text-gray-900">{stats.total_registrations}</p>
                </div>
                <FileText className="h-6 w-6 sm:h-8 sm:w-8 text-purple-600 ml-2" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-gray-600 mobile-text-base truncate">Active Hackathons</p>
                  <p className="text-xl sm:text-3xl font-bold text-gray-900">{stats.active_hackathons}</p>
                </div>
                <Calendar className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600 ml-2" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-gray-600 mobile-text-base truncate">Completed</p>
                  <p className="text-xl sm:text-3xl font-bold text-gray-900">{stats.completed_hackathons}</p>
                </div>
                <Award className="h-6 w-6 sm:h-8 sm:w-8 text-green-600 ml-2" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-gray-600 mobile-text-base truncate">Pending Submissions</p>
                  <p className="text-xl sm:text-3xl font-bold text-gray-900">{stats.pending_submissions}</p>
                </div>
                <Clock className="h-6 w-6 sm:h-8 sm:w-8 text-orange-600 ml-2" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="active" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="active" className="text-xs sm:text-sm">Active</TabsTrigger>
            <TabsTrigger value="completed" className="text-xs sm:text-sm">Completed</TabsTrigger>
            <TabsTrigger value="all" className="text-xs sm:text-sm">All</TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="space-y-6">
            {registrations.filter(r => r.hackathon?.status === 'PUBLISHED' || r.hackathon?.status === 'ONGOING').length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <Trophy className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No active hackathons</h3>
                  <p className="text-gray-500 mb-6">Join a hackathon to start building amazing projects</p>
                  <Button asChild>
                    <Link href="/hackathons">
                      <Trophy className="mr-2 h-4 w-4" />
                      Browse Hackathons
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {registrations
                  .filter(r => r.hackathon?.status === 'PUBLISHED' || r.hackathon?.status === 'ONGOING')
                  .map((registration) => (
                    <Card key={registration.id} className="hover:shadow-lg transition-shadow">
                      <CardHeader>
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex gap-2">
                            <Badge
                              variant={registration.hackathon?.mode === 'HIRING' ? 'default' : 'secondary'}
                              className="flex items-center gap-1"
                            >
                              {registration.hackathon?.mode === 'HIRING' ? <Briefcase className="h-3 w-3" /> : <Trophy className="h-3 w-3" />}
                              {registration.hackathon?.mode === 'HIRING' ? 'Hiring' : 'Innovation'}
                            </Badge>
                            <Badge className={getHackathonStatusColor(registration.hackathon?.status || '')}>
                              {registration.hackathon?.status}
                            </Badge>
                          </div>
                          <Badge className={getStatusColor(registration.status)}>
                            {registration.status === 'APPROVED' && <CheckCircle className="h-3 w-3 mr-1" />}
                            {registration.status === 'PENDING' && <AlertCircle className="h-3 w-3 mr-1" />}
                            {registration.status}
                          </Badge>
                        </div>
                        <CardTitle className="text-xl line-clamp-2">{registration.hackathon?.title}</CardTitle>
                        <CardDescription className="line-clamp-2">
                          {registration.hackathon?.description}
                        </CardDescription>
                      </CardHeader>
                      
                      <CardContent>
                        <div className="space-y-2 text-sm text-gray-500 mb-4">
                          <div className="flex justify-between">
                            <span>Start Date:</span>
                            <span className="font-medium">{formatDate(registration.hackathon?.startDate)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>End Date:</span>
                            <span className="font-medium">{formatDate(registration.hackathon?.endDate)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Participants:</span>
                            <span className="font-medium">{registration.hackathon?.totalParticipants}</span>
                          </div>
                          {registration.team && (
                            <div className="flex justify-between">
                              <span>Team:</span>
                              <span className="font-medium">{registration.team.name}</span>
                            </div>
                          )}
                        </div>

                        <div className="flex gap-2">
                          <Button asChild size="sm" variant="outline" className="flex-1">
                            <Link href={`/hackathons/${registration.hackathon?.id}`}>
                              View Details
                            </Link>
                          </Button>
                          {registration.status === 'APPROVED' && (
                            <Button asChild size="sm" className="flex-1">
                              <Link href={`/participant/hackathons/${registration.hackathon?.id}`}>
                                Dashboard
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

          <TabsContent value="completed" className="space-y-6">
            {registrations.filter(r => r.hackathon?.status === 'COMPLETED').length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <Award className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No completed hackathons</h3>
                  <p className="text-gray-500">Your completed hackathons will appear here</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {registrations
                  .filter(r => r.hackathon?.status === 'COMPLETED')
                  .map((registration) => (
                    <Card key={registration.id} className="hover:shadow-lg transition-shadow">
                      <CardHeader>
                        <div className="flex justify-between items-start mb-2">
                          <Badge
                            variant={registration.hackathon?.mode === 'HIRING' ? 'default' : 'secondary'}
                            className="flex items-center gap-1"
                          >
                            {registration.hackathon?.mode === 'HIRING' ? <Briefcase className="h-3 w-3" /> : <Trophy className="h-3 w-3" />}
                            {registration.hackathon?.mode === 'HIRING' ? 'Hiring' : 'Innovation'}
                          </Badge>
                          <Badge className="bg-purple-100 text-purple-800">
                            Completed
                          </Badge>
                        </div>
                        <CardTitle className="text-xl line-clamp-2">{registration.hackathon?.title}</CardTitle>
                      </CardHeader>
                      
                      <CardContent>
                        <div className="space-y-2 text-sm text-gray-500 mb-4">
                          <div className="flex justify-between">
                            <span>Completed:</span>
                            <span className="font-medium">{formatDate(registration.hackathon?.endDate)}</span>
                          </div>
                          {registration.team && (
                            <div className="flex justify-between">
                              <span>Team:</span>
                              <span className="font-medium">{registration.team.name}</span>
                            </div>
                          )}
                        </div>

                        <Button asChild size="sm" variant="outline" className="w-full">
                          <Link href={`/hackathons/${registration.hackathon?.id}`}>
                            View Results
                          </Link>
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="all" className="space-y-6">
            {registrations.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No registrations yet</h3>
                  <p className="text-gray-500 mb-6">Start by joining your first hackathon</p>
                  <Button asChild>
                    <Link href="/hackathons">
                      <Trophy className="mr-2 h-4 w-4" />
                      Browse Hackathons
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {registrations.map((registration) => (
                  <Card key={registration.id}>
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge
                              variant={registration.hackathon?.mode === 'HIRING' ? 'default' : 'secondary'}
                              className="flex items-center gap-1"
                            >
                              {registration.hackathon?.mode === 'HIRING' ? <Briefcase className="h-3 w-3" /> : <Trophy className="h-3 w-3" />}
                              {registration.hackathon?.mode === 'HIRING' ? 'Hiring' : 'Innovation'}
                            </Badge>
                            <Badge className={getHackathonStatusColor(registration.hackathon?.status || '')}>
                              {registration.hackathon?.status}
                            </Badge>
                            <Badge className={getStatusColor(registration.status)}>
                              {registration.status}
                            </Badge>
                          </div>
                          <h3 className="text-lg font-semibold mb-1">{registration.hackathon?.title}</h3>
                          <p className="text-gray-600 mb-2">{registration.hackathon?.description}</p>
                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            <span>Registered: {formatDate(registration.registeredAt)}</span>
                            {registration.team && <span>Team: {registration.team.name}</span>}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button asChild size="sm" variant="outline">
                            <Link href={`/hackathons/${registration.hackathon?.id}`}>
                              View
                            </Link>
                          </Button>
                          {registration.status === 'APPROVED' && registration.hackathon?.status !== 'COMPLETED' && (
                            <Button asChild size="sm">
                              <Link href={`/participant/hackathons/${registration.hackathon?.id}`}>
                                Dashboard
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
  );
}
