'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '@/components/auth/AuthProvider';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import {
  Users,
  Search,
  Filter,
  Download,
  Eye,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Calendar,
  Trophy,
  FileText,
  Star,
  Target,
  Clock,
  CheckCircle,
  AlertCircle,
  User
} from 'lucide-react';
import { toast } from 'sonner';

export default function TeamsManagementPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [teams, setTeams] = useState<any[]>([]);
  const [filteredTeams, setFilteredTeams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTrack, setFilterTrack] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    if (id) {
      fetchTeams();
    }
  }, [id]);

  useEffect(() => {
    filterTeams();
  }, [teams, searchTerm, filterTrack, filterStatus]);

  const fetchTeams = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/organizer/hackathons/${id}/teams`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      const data = await response.json();
      if (data.success) {
        setTeams(data.data);
      } else {
        toast.error(data.error || 'Failed to fetch teams');
      }
    } catch (error) {
      console.error('Error fetching teams:', error);
      toast.error('Failed to fetch teams');
    } finally {
      setLoading(false);
    }
  };

  const filterTeams = () => {
    let filtered = teams;

    if (searchTerm) {
      filtered = filtered.filter(team =>
        team.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        team.leader.fullName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterTrack !== 'all') {
      filtered = filtered.filter(team => team.track === filterTrack);
    }

    if (filterStatus !== 'all') {
      if (filterStatus === 'complete') {
        filtered = filtered.filter(team => team.isComplete);
      } else if (filterStatus === 'incomplete') {
        filtered = filtered.filter(team => !team.isComplete);
      } else if (filterStatus === 'submitted') {
        filtered = filtered.filter(team => team.submissions.length > 0);
      } else if (filterStatus === 'not-submitted') {
        filtered = filtered.filter(team => team.submissions.length === 0);
      }
    }

    setFilteredTeams(filtered);
  };

  const exportTeams = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/organizer/hackathons/${id}/export?type=teams`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `teams_export_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        toast.success('Teams data exported successfully');
      } else {
        toast.error('Failed to export teams data');
      }
    } catch (error) {
      console.error('Error exporting teams:', error);
      toast.error('Failed to export teams data');
    }
  };

  const getTeamProgress = (team: any) => {
    let progress = 0;
    if (team.members.length >= 2) progress += 25;
    if (team.track) progress += 25;
    if (team.description) progress += 25;
    if (team.submissions.length > 0) progress += 25;
    return progress;
  };

  const getUniqueTrackOptions = () => {
    const tracks = teams.map(team => team.track).filter(Boolean);
    return [...new Set(tracks)];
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

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Team Management</h1>
            <p className="text-gray-600">Manage and monitor team formation and progress</p>
          </div>
          <div className="flex gap-3">
            <Button onClick={exportTeams} variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Export Teams
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Teams</p>
                  <p className="text-3xl font-bold text-gray-900">{teams.length}</p>
                </div>
                <Users className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Complete Teams</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {teams.filter(t => t.isComplete).length}
                  </p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Submitted Projects</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {teams.filter(t => t.submissions.length > 0).length}
                  </p>
                </div>
                <FileText className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Average Team Size</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {teams.length > 0 ? Math.round(teams.reduce((sum, t) => sum + t.members.length, 0) / teams.length) : 0}
                  </p>
                </div>
                <Target className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search teams or leaders..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              
              <div className="flex gap-3">
                <select
                  value={filterTrack}
                  onChange={(e) => setFilterTrack(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm"
                >
                  <option value="all">All Tracks</option>
                  {getUniqueTrackOptions().map(track => (
                    <option key={track} value={track}>{track}</option>
                  ))}
                </select>

                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm"
                >
                  <option value="all">All Status</option>
                  <option value="complete">Complete</option>
                  <option value="incomplete">Incomplete</option>
                  <option value="submitted">Submitted</option>
                  <option value="not-submitted">Not Submitted</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Teams Grid */}
        {filteredTeams.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {teams.length === 0 ? 'No teams formed yet' : 'No teams match your filters'}
              </h3>
              <p className="text-gray-500">
                {teams.length === 0 
                  ? 'Teams will appear here once participants start forming teams'
                  : 'Try adjusting your search criteria'
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTeams.map((team) => (
              <Card key={team.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start mb-2">
                    <CardTitle className="text-lg line-clamp-2">{team.name}</CardTitle>
                    <div className="flex gap-1">
                      {team.isComplete && (
                        <Badge className="bg-green-100 text-green-800">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Complete
                        </Badge>
                      )}
                      {team.submissions.length > 0 && (
                        <Badge className="bg-blue-100 text-blue-800">
                          <FileText className="h-3 w-3 mr-1" />
                          Submitted
                        </Badge>
                      )}
                    </div>
                  </div>
                  {team.track && (
                    <Badge variant="outline" className="w-fit">
                      <Trophy className="h-3 w-3 mr-1" />
                      {team.track}
                    </Badge>
                  )}
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Team Progress */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Team Progress</span>
                      <span className="font-medium">{getTeamProgress(team)}%</span>
                    </div>
                    <Progress value={getTeamProgress(team)} className="h-2" />
                  </div>

                  {/* Team Leader */}
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-gray-700">Team Leader</p>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={team.leader.profileImage} />
                        <AvatarFallback>
                          {team.leader.fullName.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{team.leader.fullName}</p>
                        <p className="text-xs text-gray-500 truncate">{team.leader.email}</p>
                      </div>
                      <div className="flex gap-1">
                        {team.leader.githubUrl && (
                          <Button size="sm" variant="ghost" asChild className="h-6 w-6 p-0">
                            <a href={team.leader.githubUrl} target="_blank" rel="noopener noreferrer">
                              <Github className="h-3 w-3" />
                            </a>
                          </Button>
                        )}
                        {team.leader.linkedinUrl && (
                          <Button size="sm" variant="ghost" asChild className="h-6 w-6 p-0">
                            <a href={team.leader.linkedinUrl} target="_blank" rel="noopener noreferrer">
                              <Linkedin className="h-3 w-3" />
                            </a>
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Team Members */}
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-gray-700">
                      Members ({team.members.length}/{team.maxMembers})
                    </p>
                    <div className="space-y-2">
                      {team.members.slice(0, 3).map((member: any) => (
                        <div key={member.id} className="flex items-center gap-2">
                          <Avatar className="h-6 w-6">
                            <AvatarImage src={member.user?.profileImage} />
                            <AvatarFallback className="text-xs">
                              {member.user?.fullName?.charAt(0) || member.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm truncate">
                            {member.user?.fullName || member.name}
                          </span>
                          <Badge variant="outline" className="text-xs">
                            {member.role}
                          </Badge>
                        </div>
                      ))}
                      {team.members.length > 3 && (
                        <p className="text-xs text-gray-500">
                          +{team.members.length - 3} more members
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Team Description */}
                  {team.description && (
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-gray-700">Description</p>
                      <p className="text-sm text-gray-600 line-clamp-2">{team.description}</p>
                    </div>
                  )}

                  {/* Team Stats */}
                  <div className="grid grid-cols-2 gap-3 pt-2 border-t">
                    <div className="text-center">
                      <p className="text-lg font-bold text-gray-900">{team.submissions.length}</p>
                      <p className="text-xs text-gray-500">Submissions</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold text-gray-900">{team.inviteCode}</p>
                      <p className="text-xs text-gray-500">Invite Code</p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-2">
                    <Button size="sm" variant="outline" className="flex-1">
                      <Eye className="mr-1 h-3 w-3" />
                      View Details
                    </Button>
                    <Button size="sm" variant="outline" asChild>
                      <a href={`mailto:${team.leader.email}`}>
                        <Mail className="mr-1 h-3 w-3" />
                        Contact
                      </a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}