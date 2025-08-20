'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '@/components/auth/AuthProvider';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { TeamChat } from '@/components/chat/TeamChat';
import { RealtimeUpdates } from '@/components/realtime/RealtimeUpdates';
import {
  Users,
  Plus,
  Upload,
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
  FileText,
  Github,
  ExternalLink,
  Copy,
  UserPlus,
  MessageSquare,
  MessageCircle
} from 'lucide-react';
import { toast } from 'sonner';

export default function ParticipantHackathonPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [hackathon, setHackathon] = useState<any>(null);
  const [registration, setRegistration] = useState<any>(null);
  const [team, setTeam] = useState<any>(null);
  const [submission, setSubmission] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showCreateTeam, setShowCreateTeam] = useState(false);
  const [showJoinTeam, setShowJoinTeam] = useState(false);
  const [showSubmission, setShowSubmission] = useState(false);

  const [teamForm, setTeamForm] = useState({
    name: '',
    description: '',
    track: hackathon?.tracks?.[0] || ''
  });
  
  // Update team form track when hackathon data loads
  useEffect(() => {
    if (hackathon?.tracks?.length > 0 && !teamForm.track) {
      setTeamForm(prev => ({
        ...prev,
        track: hackathon.tracks[0]
      }));
    }
  }, [hackathon]);

  const [joinForm, setJoinForm] = useState({
    invite_code: ''
  });

  const [submissionForm, setSubmissionForm] = useState({
    title: '',
    description: '',
    demo_url: '',
    github_url: '',
    tech_stack: '',
    challenges_faced: '',
    future_scope: '',
    track: hackathon?.tracks?.[0] || ''
  });
  
  // Update submission form track when hackathon data loads
  useEffect(() => {
    if (hackathon?.tracks?.length > 0 && !submissionForm.track) {
      setSubmissionForm(prev => ({
        ...prev,
        track: hackathon.tracks[0]
      }));
    }
  }, [hackathon]);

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

      // Fetch registration
      const registrationResponse = await fetch(`/api/hackathons/${id}/registration`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const registrationData = await registrationResponse.json();
      if (registrationData.success) {
        setRegistration(registrationData.data);
        
        // If user has a team, fetch team details
        if (registrationData.data.teamId) {
          fetchTeamDetails(registrationData.data.teamId);
        }
      }

      // Fetch submission if exists
      fetchSubmission();
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTeamDetails = async (teamId: number) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/teams/${teamId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setTeam(data.data);
      }
    } catch (error) {
      console.error('Error fetching team:', error);
    }
  };

  const fetchSubmission = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/hackathons/${id}/submission`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setSubmission(data.data);
      }
    } catch (error) {
      console.error('Error fetching submission:', error);
    }
  };

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/teams/create', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          hackathon_id: id,
          ...teamForm
        })
      });

      const data = await response.json();
      if (data.success) {
        toast.success('Team created successfully!');
        setShowCreateTeam(false);
        fetchData();
      } else {
        toast.error(data.error || 'Failed to create team');
      }
    } catch (error) {
      toast.error('Failed to create team');
    }
  };

  const handleJoinTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/teams/join', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(joinForm)
      });

      const data = await response.json();
      if (data.success) {
        toast.success('Successfully joined team!');
        setShowJoinTeam(false);
        fetchData();
      } else {
        toast.error(data.error || 'Failed to join team');
      }
    } catch (error) {
      toast.error('Failed to join team');
    }
  };

  const handleSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      
      // Add form fields
      Object.entries(submissionForm).forEach(([key, value]) => {
        formData.append(key, value);
      });
      
      formData.append('hackathon_id', id as string);
      formData.append('team_id', team.id.toString());

      // Add files if selected
      const pitchDeck = (document.getElementById('pitch_deck') as HTMLInputElement)?.files?.[0];
      const demoVideo = (document.getElementById('demo_video') as HTMLInputElement)?.files?.[0];
      const projectFiles = (document.getElementById('project_files') as HTMLInputElement)?.files;

      if (pitchDeck) formData.append('pitch_deck', pitchDeck);
      if (demoVideo) formData.append('demo_video', demoVideo);
      if (projectFiles) {
        Array.from(projectFiles).forEach(file => {
          formData.append('project_files', file);
        });
      }

      const response = await fetch('/api/submissions/create', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();
      if (data.success) {
        toast.success('Submission created successfully!');
        setShowSubmission(false);
        fetchSubmission();
      } else {
        toast.error(data.error || 'Failed to create submission');
      }
    } catch (error) {
      toast.error('Failed to create submission');
    }
  };

  const copyInviteCode = () => {
    if (team?.inviteCode) {
      navigator.clipboard.writeText(team.inviteCode);
      toast.success('Invite code copied to clipboard!');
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-3/4 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
            <div className="bg-white rounded-lg p-6">
              <div className="h-40 bg-gray-200 rounded mb-4"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!hackathon || !registration) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
          <p className="text-gray-600">You are not registered for this hackathon.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{hackathon.title}</h1>
          <div className="flex items-center gap-4">
            <Badge className="bg-green-100 text-green-800">
              <CheckCircle className="h-3 w-3 mr-1" />
              Registered
            </Badge>
            {registration.status === 'APPROVED' && (
              <Badge className="bg-blue-100 text-blue-800">Approved</Badge>
            )}
            {team && (
              <Badge variant="outline">Team: {team.name}</Badge>
            )}
            <RealtimeUpdates hackathonId={parseInt(id as string)} teamId={team?.id} />
          </div>
        </div>

        {/* Status Alert */}
        {registration.status === 'PENDING' && (
          <Alert className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Your registration is pending approval from the organizers.
            </AlertDescription>
          </Alert>
        )}

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="team">Team</TabsTrigger>
            <TabsTrigger value="submission">Submission</TabsTrigger>
            <TabsTrigger value="chat">Chat</TabsTrigger>
            <TabsTrigger value="timeline">Timeline</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Hackathon Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <Calendar className="h-5 w-5 text-gray-400" />
                      <div>
                        <div className="font-medium">Duration</div>
                        <div className="text-sm text-gray-600">
                          {formatDate(hackathon.startDate)} - {formatDate(hackathon.endDate)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Clock className="h-5 w-5 text-gray-400" />
                      <div>
                        <div className="font-medium">Submission Deadline</div>
                        <div className="text-sm text-gray-600">
                          {formatDate(hackathon.submissionDeadline)}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <Users className="h-5 w-5 text-gray-400" />
                      <div>
                        <div className="font-medium">Team Size</div>
                        <div className="text-sm text-gray-600">
                          {hackathon.minTeamSize} - {hackathon.maxTeamSize} members
                        </div>
                      </div>
                    </div>
                    {hackathon.prizePool && (
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-gray-400" />
                        <div>
                          <div className="font-medium">Prize Pool</div>
                          <div className="text-sm text-gray-600">
                            ${hackathon.prizePool.toLocaleString()}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {hackathon.tracks && hackathon.tracks.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Available Tracks</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {hackathon.tracks.map((track: string, index: number) => (
                      <Badge key={index} variant="outline">{track}</Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="team" className="space-y-6">
            {!team ? (
              <Card>
                <CardHeader>
                  <CardTitle>Team Management</CardTitle>
                  <CardDescription>
                    You need to create or join a team to participate
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-4">
                    <Dialog open={showCreateTeam} onOpenChange={setShowCreateTeam}>
                      <DialogTrigger asChild>
                        <Button>
                          <Plus className="mr-2 h-4 w-4" />
                          Create Team
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Create New Team</DialogTitle>
                          <DialogDescription>
                            Create a team for this hackathon
                          </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleCreateTeam} className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="team-name">Team Name</Label>
                            <Input
                              id="team-name"
                              value={teamForm.name}
                              onChange={(e) => setTeamForm(prev => ({ ...prev, name: e.target.value }))}
                              placeholder="Enter team name"
                              required
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="team-description">Description</Label>
                            <Textarea
                              id="team-description"
                              value={teamForm.description}
                              onChange={(e) => setTeamForm(prev => ({ ...prev, description: e.target.value }))}
                              placeholder="Describe your team and project idea"
                              rows={3}
                            />
                          </div>
                          {hackathon.tracks && hackathon.tracks.length > 0 && (
                            <div className="space-y-2">
                              <Label htmlFor="team-track">Track</Label>
                              <select
                                id="team-track"
                                value={teamForm.track}
                                onChange={(e) => setTeamForm(prev => ({ ...prev, track: e.target.value }))}
                                className="w-full p-2 border rounded-md"
                              >
                                <option value="">Select a track</option>
                                {hackathon.tracks.map((track: string) => (
                                  <option key={track} value={track}>{track}</option>
                                ))}
                              </select>
                            </div>
                          )}
                          <Button type="submit" className="w-full">Create Team</Button>
                        </form>
                      </DialogContent>
                    </Dialog>

                    <Dialog open={showJoinTeam} onOpenChange={setShowJoinTeam}>
                      <DialogTrigger asChild>
                        <Button variant="outline">
                          <UserPlus className="mr-2 h-4 w-4" />
                          Join Team
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Join Existing Team</DialogTitle>
                          <DialogDescription>
                            Enter the invite code shared by your team leader
                          </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleJoinTeam} className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="invite-code">Invite Code</Label>
                            <Input
                              id="invite-code"
                              value={joinForm.invite_code}
                              onChange={(e) => setJoinForm(prev => ({ ...prev, invite_code: e.target.value }))}
                              placeholder="Enter 6-character invite code"
                              required
                            />
                          </div>
                          <Button type="submit" className="w-full">Join Team</Button>
                        </form>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>{team.name}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{team.inviteCode}</Badge>
                      <Button size="sm" variant="ghost" onClick={copyInviteCode}>
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardTitle>
                  <CardDescription>{team.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2">Team Members ({team.members?.length || 0}/{team.maxMembers})</h4>
                      <div className="space-y-2">
                        {team.members?.map((member: any) => (
                          <div key={member.id} className="flex items-center justify-between p-3 border rounded-lg">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                                <span className="text-sm font-medium text-purple-600">
                                  {member.user.fullName.charAt(0)}
                                </span>
                              </div>
                              <div>
                                <div className="font-medium">{member.user.fullName}</div>
                                <div className="text-sm text-gray-500">{member.user.email}</div>
                              </div>
                            </div>
                            <Badge variant={member.role === 'leader' ? 'default' : 'secondary'}>
                              {member.role}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    {team.track && (
                      <div>
                        <h4 className="font-medium mb-2">Track</h4>
                        <Badge variant="outline">{team.track}</Badge>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="submission" className="space-y-6">
            {!submission ? (
              <Card>
                <CardHeader>
                  <CardTitle>Project Submission</CardTitle>
                  <CardDescription>
                    Submit your project before the deadline
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {!team ? (
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        You need to be part of a team to submit a project.
                      </AlertDescription>
                    </Alert>
                  ) : (
                    <Dialog open={showSubmission} onOpenChange={setShowSubmission}>
                      <DialogTrigger asChild>
                        <Button>
                          <Upload className="mr-2 h-4 w-4" />
                          Submit Project
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle>Submit Your Project</DialogTitle>
                          <DialogDescription>
                            Provide details about your project and upload relevant files
                          </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSubmission} className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="submission-title">Project Title</Label>
                            <Input
                              id="submission-title"
                              value={submissionForm.title}
                              onChange={(e) => setSubmissionForm(prev => ({ ...prev, title: e.target.value }))}
                              placeholder="Enter project title"
                              required
                            />
                          </div>
                          
                          <div className="space-y-2">
                            <Label htmlFor="submission-description">Description</Label>
                            <Textarea
                              id="submission-description"
                              value={submissionForm.description}
                              onChange={(e) => setSubmissionForm(prev => ({ ...prev, description: e.target.value }))}
                              placeholder="Describe your project, its features, and impact"
                              rows={4}
                              required
                            />
                          </div>

                          <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="demo-url">Demo URL</Label>
                              <Input
                                id="demo-url"
                                value={submissionForm.demo_url}
                                onChange={(e) => setSubmissionForm(prev => ({ ...prev, demo_url: e.target.value }))}
                                placeholder="https://your-demo.com"
                              />
                            </div>
                            
                            <div className="space-y-2">
                              <Label htmlFor="github-url">GitHub Repository</Label>
                              <Input
                                id="github-url"
                                value={submissionForm.github_url}
                                onChange={(e) => setSubmissionForm(prev => ({ ...prev, github_url: e.target.value }))}
                                placeholder="https://github.com/username/repo"
                              />
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="tech-stack">Tech Stack</Label>
                            <Input
                              id="tech-stack"
                              value={submissionForm.tech_stack}
                              onChange={(e) => setSubmissionForm(prev => ({ ...prev, tech_stack: e.target.value }))}
                              placeholder="React, Node.js, MongoDB, etc."
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="challenges">Challenges Faced</Label>
                            <Textarea
                              id="challenges"
                              value={submissionForm.challenges_faced}
                              onChange={(e) => setSubmissionForm(prev => ({ ...prev, challenges_faced: e.target.value }))}
                              placeholder="What challenges did you encounter and how did you solve them?"
                              rows={3}
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="future-scope">Future Scope</Label>
                            <Textarea
                              id="future-scope"
                              value={submissionForm.future_scope}
                              onChange={(e) => setSubmissionForm(prev => ({ ...prev, future_scope: e.target.value }))}
                              placeholder="How would you extend this project in the future?"
                              rows={3}
                            />
                          </div>

                          <div className="space-y-4">
                            <h4 className="font-medium">File Uploads</h4>
                            
                            <div className="space-y-2">
                              <Label htmlFor="pitch_deck">Pitch Deck (PDF)</Label>
                              <Input
                                id="pitch_deck"
                                type="file"
                                accept=".pdf,.ppt,.pptx"
                              />
                            </div>
                            
                            <div className="space-y-2">
                              <Label htmlFor="demo_video">Demo Video</Label>
                              <Input
                                id="demo_video"
                                type="file"
                                accept="video/*"
                              />
                            </div>
                            
                            <div className="space-y-2">
                              <Label htmlFor="project_files">Project Files</Label>
                              <Input
                                id="project_files"
                                type="file"
                                multiple
                                accept=".zip,.rar,.tar.gz"
                              />
                            </div>
                          </div>

                          <Button type="submit" className="w-full">Submit Project</Button>
                        </form>
                      </DialogContent>
                    </Dialog>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    {submission.title}
                  </CardTitle>
                  <CardDescription>
                    Submitted on {formatDate(submission.submittedAt)}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <p className="text-gray-700">{submission.description}</p>
                    
                    <div className="flex flex-wrap gap-4">
                      {submission.demoUrl && (
                        <Button variant="outline" size="sm" asChild>
                          <a href={submission.demoUrl} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="mr-2 h-4 w-4" />
                            Demo
                          </a>
                        </Button>
                      )}
                      {submission.githubUrl && (
                        <Button variant="outline" size="sm" asChild>
                          <a href={submission.githubUrl} target="_blank" rel="noopener noreferrer">
                            <Github className="mr-2 h-4 w-4" />
                            GitHub
                          </a>
                        </Button>
                      )}
                    </div>

                    {submission.techStack && submission.techStack.length > 0 && (
                      <div>
                        <h4 className="font-medium mb-2">Tech Stack</h4>
                        <div className="flex flex-wrap gap-2">
                          {submission.techStack.map((tech: string, index: number) => (
                            <Badge key={index} variant="outline">{tech}</Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="chat" className="space-y-6">
            {team ? (
              <TeamChat teamId={team.id} team={team} />
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Team Chat Unavailable</h3>
                  <p className="text-gray-500">You need to be part of a team to access team chat.</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="timeline" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Important Dates</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-4 p-3 border rounded-lg">
                    <Calendar className="h-5 w-5 text-blue-600" />
                    <div>
                      <div className="font-medium">Hackathon Starts</div>
                      <div className="text-sm text-gray-600">{formatDate(hackathon.startDate)}</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4 p-3 border rounded-lg">
                    <Clock className="h-5 w-5 text-orange-600" />
                    <div>
                      <div className="font-medium">Submission Deadline</div>
                      <div className="text-sm text-gray-600">{formatDate(hackathon.submissionDeadline)}</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4 p-3 border rounded-lg">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <div>
                      <div className="font-medium">Hackathon Ends</div>
                      <div className="text-sm text-gray-600">{formatDate(hackathon.endDate)}</div>
                    </div>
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
