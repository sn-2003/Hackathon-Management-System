'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '@/components/auth/AuthProvider';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { BlockedParticipants } from '@/components/organizer/BlockedParticipants';
import { RealtimeUpdates } from '@/components/realtime/RealtimeUpdates';
import {
  Users,
  UserCheck,
  UserX,
  Star,
  FileText,
  Calendar,
  Settings,
  Plus,
  Mail,
  Download,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  Award,
  BarChart3,
  Megaphone,
  TrendingUp,
  Target,
  Activity
} from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function OrganizerHackathonPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const { user } = useAuth();
  const [hackathon, setHackathon] = useState<any>(null);
  const [participants, setParticipants] = useState<any[]>([]);
  const [judges, setJudges] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddJudge, setShowAddJudge] = useState(false);
  const [judgeEmail, setJudgeEmail] = useState('');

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
  const [expertiseAreas, setExpertiseAreas] = useState('');

  useEffect(() => {
    if (id) {
      fetchData();
    }
  }, [id]);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      
      // Fetch hackathon details
      const hackathonResponse = await fetch(`/api/hackathons/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const hackathonData = await hackathonResponse.json();
      if (hackathonData.success) {
        setHackathon(hackathonData.data);
      }

      // Fetch participants
      const participantsResponse = await fetch(`/api/organizer/hackathons/${id}/participants`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const participantsData = await participantsResponse.json();
      if (participantsData.success) {
        setParticipants(participantsData.data);
      }

      // Fetch judges
      const judgesResponse = await fetch(`/api/organizer/hackathons/${id}/judges`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const judgesData = await judgesResponse.json();
      if (judgesData.success) {
        setJudges(judgesData.data);
      }

      // Fetch submissions
      const submissionsResponse = await fetch(`/api/organizer/hackathons/${id}/submissions`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const submissionsData = await submissionsResponse.json();
      if (submissionsData.success) {
        setSubmissions(submissionsData.data);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleParticipantStatusUpdate = async (registrationId: number, status: 'REGISTERED' | 'CHECKED_IN') => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/organizer/hackathons/${id}/participants`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          registration_id: registrationId,
          status
        })
      });

      const data = await response.json();
      if (data.success) {
        toast.success(status === 'CHECKED_IN' ? 'Participant checked in successfully' : 'Participant status updated');
        fetchData(); // Refresh data
      } else {
        toast.error(data.error || 'Failed to update participant status');
      }
    } catch (error) {
      toast.error('Failed to update participant status');
    }
  };

  const handleAddJudge = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/organizer/hackathons/${id}/judges`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          judge_email: judgeEmail,
          expertise_areas: expertiseAreas.split(',').map(area => area.trim()).filter(area => area)
        })
      });

      const data = await response.json();
      if (data.success) {
        toast.success('Judge assigned successfully');
        setShowAddJudge(false);
        setJudgeEmail('');
        setExpertiseAreas('');
        fetchData();
      } else {
        toast.error(data.error || 'Failed to assign judge');
      }
    } catch (error) {
      toast.error('Failed to assign judge');
    }
  };

  const handlePublish = async () => {
    if (!window.confirm('Are you sure you want to publish this hackathon? It will be visible to all users.')) {
      return;
    }
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/hackathons/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: 'PUBLISHED' }),
      });

      const data = await response.json();
      if (data.success) {
        toast.success('Hackathon published successfully!');
        // Refresh the page to show updated status
        window.location.reload();
      } else {
        throw new Error(data.error || 'Failed to publish hackathon');
      }
    } catch (error) {
      console.error('Error publishing hackathon:', error);
      toast.error('Failed to publish hackathon');
    }
  };

  const handleUnpublish = async () => {
    if (!window.confirm('Are you sure you want to unpublish this hackathon? It will no longer be visible to participants.')) {
      return;
    }
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/hackathons/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: 'DRAFT' }),
      });

      const data = await response.json();
      if (data.success) {
        toast.success('Hackathon unpublished successfully!');
        // Refresh the page to show updated status
        window.location.reload();
      } else {
        throw new Error(data.error || 'Failed to unpublish hackathon');
      }
    } catch (error) {
      console.error('Error unpublishing hackathon:', error);
      toast.error('Failed to unpublish hackathon');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'REGISTERED': return 'bg-blue-100 text-blue-800';
      case 'CHECKED_IN': return 'bg-green-100 text-green-800';
      case 'PENDING': // Keeping for backward compatibility
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-3/4 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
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

  if (!hackathon) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Hackathon Not Found</h1>
          <p className="text-gray-600">You don't have permission to manage this hackathon.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header with actions */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{hackathon.title}</h1>
            <div className="flex items-center gap-4">
              <Badge variant={hackathon.mode === 'HIRING' ? 'default' : 'secondary'}>
                {hackathon.mode === 'HIRING' ? 'Hiring' : 'Innovation'} Hackathon
              </Badge>
              <Badge className={getStatusColor(hackathon.status)}>
                {hackathon.status}
              </Badge>
              <RealtimeUpdates hackathonId={parseInt(id)} />
            </div>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={() => router.push(`/organizer/hackathons/${id}/edit`)}
            >
              Edit Hackathon
            </Button>
            <Button 
              variant="outline" 
              onClick={() => router.push(`/organizer/hackathons/${id}/live`)}
            >
              <Activity className="mr-2 h-4 w-4" />
              Live Dashboard
            </Button>
            {hackathon.status === 'DRAFT' ? (
              <Button 
                onClick={handlePublish}
                className="bg-green-600 hover:bg-green-700"
              >
                Publish Hackathon
              </Button>
            ) : (
              <Button 
                variant="outline"
                onClick={handleUnpublish}
              >
                Unpublish
              </Button>
            )}
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Participants</p>
                  <p className="text-3xl font-bold text-gray-900">{participants.length}</p>
                </div>
                <Users className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Approved</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {participants.filter(p => p.status === 'APPROVED').length}
                  </p>
                </div>
                <UserCheck className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Submissions</p>
                  <p className="text-3xl font-bold text-gray-900">{submissions.length}</p>
                </div>
                <FileText className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Judges</p>
                  <p className="text-3xl font-bold text-gray-900">{judges.length}</p>
                </div>
                <Star className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="participants" className="space-y-6">
          <TabsList>
            <TabsTrigger value="participants">Participants ({participants.length})</TabsTrigger>
            <TabsTrigger value="blocked">Blocked</TabsTrigger>
            <TabsTrigger value="teams">Teams</TabsTrigger>
            <TabsTrigger value="judges">Judges ({judges.length})</TabsTrigger>
            <TabsTrigger value="submissions">Submissions ({submissions.length})</TabsTrigger>
            <TabsTrigger value="announcements">Announcements</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="participants" className="space-y-6">
            {participants.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No participants yet</h3>
                  <p className="text-gray-500">Participants will appear here once they register for your hackathon</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {participants.map((participant) => (
                  <Card key={participant.id}>
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-4 mb-4">
                            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                              <span className="text-lg font-medium text-purple-600">
                                {participant.user.fullName.charAt(0)}
                              </span>
                            </div>
                            <div>
                              <h3 className="text-lg font-semibold">{participant.user.fullName}</h3>
                              <p className="text-gray-600">{participant.user.email}</p>
                            </div>
                            <Badge className={getStatusColor(participant.status)}>
                              {participant.status}
                            </Badge>
                          </div>

                          <div className="grid md:grid-cols-2 gap-4 mb-4">
                            <div>
                              <p className="text-sm font-medium text-gray-700">Bio</p>
                              <p className="text-sm text-gray-600">{participant.user.bio || 'No bio provided'}</p>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-700">Skills</p>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {participant.user.skills && participant.user.skills.length > 0 ? (
                                  participant.user.skills.slice(0, 3).map((skill: string, index: number) => (
                                    <Badge key={index} variant="outline" className="text-xs">
                                      {skill}
                                    </Badge>
                                  ))
                                ) : (
                                  <span className="text-sm text-gray-500">No skills listed</span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                            <span>Registered: {formatDate(participant.registeredAt)}</span>
                            {participant.user.university && <span>University: {participant.user.university}</span>}
                            {participant.user.experienceLevel && <span>Level: {participant.user.experienceLevel}</span>}
                          </div>

                          {participant.motivation && (
                            <div className="mb-4">
                              <p className="text-sm font-medium text-gray-700">Motivation</p>
                              <p className="text-sm text-gray-600">{participant.motivation}</p>
                            </div>
                          )}

                          {participant.team && (
                            <div className="mb-4">
                              <p className="text-sm font-medium text-gray-700">Team</p>
                              <Badge variant="outline">{participant.team.name}</Badge>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-col gap-2">
                          {participant.status !== 'CHECKED_IN' && (
                            <Button
                              size="sm"
                              onClick={() => handleParticipantStatusUpdate(participant.id, 'CHECKED_IN')}
                            >
                              <CheckCircle className="mr-2 h-4 w-4" />
                              Check In
                            </Button>
                          )}
                          
                          {participant.user.resumeUrl && (
                            <Button size="sm" variant="outline" asChild>
                              <a href={participant.user.resumeUrl} target="_blank" rel="noopener noreferrer">
                                <Download className="mr-2 h-4 w-4" />
                                Resume
                              </a>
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

          <TabsContent value="blocked" className="space-y-6">
            <BlockedParticipants hackathonId={parseInt(id, 10)} />
          </TabsContent>

          <TabsContent value="teams" className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Team Management</h3>
              <div className="flex gap-2">
                <Button variant="outline" asChild>
                  <Link href={`/organizer/hackathons/${id}/teams`}>
                    <Users className="mr-2 h-4 w-4" />
                    Manage Teams
                  </Link>
                </Button>
                <Button variant="outline" onClick={() => exportAnalytics('teams')}>
                  <Download className="mr-2 h-4 w-4" />
                  Export
                </Button>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardContent className="p-6 text-center">
                  <Users className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-gray-900">0</p>
                  <p className="text-sm text-gray-600">Total Teams</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 text-center">
                  <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-gray-900">0</p>
                  <p className="text-sm text-gray-600">Complete Teams</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 text-center">
                  <FileText className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-gray-900">0</p>
                  <p className="text-sm text-gray-600">Submitted Projects</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="judges" className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Assigned Judges</h3>
              <Dialog open={showAddJudge} onOpenChange={setShowAddJudge}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Judge
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Assign Judge</DialogTitle>
                    <DialogDescription>
                      Add a judge to evaluate submissions for this hackathon
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleAddJudge} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="judge-email">Judge Email</Label>
                      <Input
                        id="judge-email"
                        type="email"
                        value={judgeEmail}
                        onChange={(e) => setJudgeEmail(e.target.value)}
                        placeholder="judge@example.com"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="expertise">Expertise Areas (comma-separated)</Label>
                      <Input
                        id="expertise"
                        value={expertiseAreas}
                        onChange={(e) => setExpertiseAreas(e.target.value)}
                        placeholder="AI/ML, Web Development, Mobile Apps"
                      />
                    </div>
                    <Button type="submit" className="w-full">Assign Judge</Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {judges.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <Star className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No judges assigned</h3>
                  <p className="text-gray-500">Add judges to evaluate submissions for your hackathon</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {judges.map((judge) => (
                  <Card key={judge.id}>
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                          <Star className="h-6 w-6 text-orange-600" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold">{judge.user.fullName}</h3>
                          <p className="text-gray-600 text-sm">{judge.user.email}</p>
                          {judge.user.bio && (
                            <p className="text-gray-600 text-sm mt-2">{judge.user.bio}</p>
                          )}
                          {judge.expertiseAreas && judge.expertiseAreas.length > 0 && (
                            <div className="mt-3">
                              <p className="text-sm font-medium text-gray-700 mb-1">Expertise</p>
                              <div className="flex flex-wrap gap-1">
                                {judge.expertiseAreas.map((area: string, index: number) => (
                                  <Badge key={index} variant="outline" className="text-xs">
                                    {area}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                          <div className="mt-3 text-sm text-gray-500">
                            <span>Assigned: {formatDate(judge.assignedAt)}</span>
                            <span className="ml-4">Scores given: {judge._count?.scores || 0}</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="submissions" className="space-y-6">
            {submissions.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No submissions yet</h3>
                  <p className="text-gray-500">Submissions will appear here once teams start submitting their projects</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {submissions.map((submission) => (
                  <Card key={submission.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <CardTitle className="text-lg line-clamp-2">{submission.title}</CardTitle>
                      <CardDescription>
                        Team: {submission.team.name}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-600 mb-4 line-clamp-3">
                        {submission.description}
                      </p>

                      <div className="space-y-2 text-sm text-gray-500 mb-4">
                        <div>Submitted: {formatDate(submission.submittedAt)}</div>
                        {submission.techStack && submission.techStack.length > 0 && (
                          <div>
                            <span className="font-medium">Tech:</span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {submission.techStack.slice(0, 3).map((tech: string, index: number) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                  {tech}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <Button size="sm" variant="outline" className="w-full">
                        <Eye className="mr-2 h-4 w-4" />
                        View Details
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="announcements" className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Communication</h3>
              <Button asChild>
                <Link href={`/organizer/hackathons/${id}/announcements`}>
                  <Megaphone className="mr-2 h-4 w-4" />
                  Manage Announcements
                </Link>
              </Button>
            </div>
            
            <Card>
              <CardContent className="text-center py-12">
                <Megaphone className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Communication Hub</h3>
                <p className="text-gray-500 mb-6">Send announcements and updates to all participants</p>
                <Button asChild>
                  <Link href={`/organizer/hackathons/${id}/announcements`}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Announcement
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Analytics & Reports</h3>
              <div className="flex gap-2">
                <Button asChild variant="outline">
                  <Link href={`/organizer/hackathons/${id}/live`}>
                    <Activity className="mr-2 h-4 w-4" />
                    Live Dashboard
                  </Link>
                </Button>
                <Button asChild>
                  <Link href={`/organizer/hackathons/${id}/analytics`}>
                    <BarChart3 className="mr-2 h-4 w-4" />
                    Full Analytics
                  </Link>
                </Button>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardContent className="p-6 text-center">
                  <TrendingUp className="h-8 w-8 text-green-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-gray-900">
                    {Math.round(
                      (participants.filter(p => p.status === 'APPROVED').length / Math.max(participants.length, 1)) * 100
                    )}%
                  </p>
                  <p className="text-sm text-gray-600">Approval Rate</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 text-center">
                  <Target className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-gray-900">0</p>
                  <p className="text-sm text-gray-600">Avg Team Size</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 text-center">
                  <Award className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-gray-900">0%</p>
                  <p className="text-sm text-gray-600">Submission Rate</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Hackathon Settings</CardTitle>
                <CardDescription>
                  Manage your hackathon configuration and status
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium mb-2">Timeline</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Start Date:</span>
                          <span>{formatDate(hackathon.startDate)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>End Date:</span>
                          <span>{formatDate(hackathon.endDate)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Registration Deadline:</span>
                          <span>{formatDate(hackathon.registrationDeadline)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Submission Deadline:</span>
                          <span>{formatDate(hackathon.submissionDeadline)}</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium mb-2">Configuration</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Team Size:</span>
                          <span>{hackathon.minTeamSize} - {hackathon.maxTeamSize}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Format:</span>
                          <span>{hackathon.isOnline ? 'Online' : hackathon.location}</span>
                        </div>
                        {hackathon.prizePool && (
                          <div className="flex justify-between">
                            <span>Prize Pool:</span>
                            <span>${hackathon.prizePool.toLocaleString()}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <Button variant="outline">
                      <Settings className="mr-2 h-4 w-4" />
                      Edit Hackathon
                    </Button>
                    <Button variant="outline" asChild>
                      <Link href={`/organizer/hackathons/${id}/announcements`}>
                        <Mail className="mr-2 h-4 w-4" />
                        Send Announcement
                      </Link>
                    </Button>
                    {hackathon.status === 'COMPLETED' && (
                      <Button variant="outline">
                        <Award className="mr-2 h-4 w-4" />
                        View Results
                      </Button>
                    )}
                    <Button variant="outline" asChild>
                      <Link href={`/organizer/hackathons/${id}/analytics`}>
                        <BarChart3 className="mr-2 h-4 w-4" />
                        Analytics
                      </Link>
                    </Button>
                    <Button variant="outline" asChild>
                      <Link href={`/organizer/hackathons/${id}/live`}>
                        <Activity className="mr-2 h-4 w-4" />
                        Live Dashboard
                      </Link>
                    </Button>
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
