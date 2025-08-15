'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/components/auth/AuthProvider';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Trophy, Briefcase, Plus, X, Loader2 } from 'lucide-react';

// Helper function to convert date to local datetime string for input
const toLocalDatetimeString = (dateString: string | Date) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '';
  
  // Format as YYYY-MM-DDTHH:MM in local timezone
  const pad = (num: number) => num.toString().padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export default function EditHackathonPage() {
  const router = useRouter();
  const { id } = useParams();
  const { user } = useAuth();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tracks, setTracks] = useState<string[]>([]);
  const [newTrack, setNewTrack] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState('');
  const [jobRoles, setJobRoles] = useState<string[]>([]);
  const [newJobRole, setNewJobRole] = useState('');
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    theme: '',
    mode: 'NORMAL' as 'NORMAL' | 'HIRING',
    status: 'DRAFT' as 'DRAFT' | 'PUBLISHED' | 'REGISTRATION_OPEN' | 'REGISTRATION_CLOSED' | 'IN_PROGRESS' | 'JUDGING' | 'COMPLETED',
    start_date: '',
    end_date: '',
    registration_deadline: '',
    submission_deadline: '',
    max_team_size: 4,
    min_team_size: 1,
    is_online: true,
    location: '',
    prize_pool: '',
    rules: '',
    company_profile: '',
    judging_criteria: {
      innovation: 25,
      technical_implementation: 25,
      user_experience: 25,
      presentation: 25,
    }
  });

  useEffect(() => {
    const fetchHackathon = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`/api/hackathons/${id}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        
        if (!response.ok) throw new Error('Failed to fetch hackathon');
        
        const data = await response.json();
        if (data.success && data.data) {
          const hackathon = data.data;
          setFormData({
            title: hackathon.title,
            description: hackathon.description,
            theme: hackathon.theme || '',
            mode: hackathon.mode || 'NORMAL',
            status: hackathon.status || 'DRAFT',
            start_date: hackathon.start_date ? toLocalDatetimeString(hackathon.start_date) : '',
            end_date: hackathon.end_date ? toLocalDatetimeString(hackathon.end_date) : '',
            registration_deadline: hackathon.registration_deadline ? toLocalDatetimeString(hackathon.registration_deadline) : '',
            submission_deadline: hackathon.submission_deadline ? toLocalDatetimeString(hackathon.submission_deadline) : '',
            max_team_size: hackathon.max_team_size || 4,
            min_team_size: hackathon.min_team_size || 1,
            is_online: hackathon.is_online ?? true,
            location: hackathon.location || '',
            prize_pool: hackathon.prize_pool?.toString() || '',
            rules: hackathon.rules || '',
            company_profile: hackathon.company_profile || '',
            judging_criteria: hackathon.judging_criteria || {
              innovation: 25,
              technical_implementation: 25,
              user_experience: 25,
              presentation: 25,
            }
          });
          
          setTracks(hackathon.tracks || []);
          setSkills(hackathon.required_skills || []);
          setJobRoles(hackathon.job_roles || []);
        }
      } catch (error) {
        console.error('Error fetching hackathon:', error);
        toast.error('Failed to load hackathon data');
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchHackathon();
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseInt(value) || 0 : value
    }));
  };

  const addTrack = () => {
    if (newTrack.trim() && !tracks.includes(newTrack.trim())) {
      setTracks([...tracks, newTrack.trim()]);
      setNewTrack('');
    }
  };

  const removeTrack = (track: string) => {
    setTracks(tracks.filter(t => t !== track));
  };

  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const removeSkill = (skill: string) => {
    setSkills(skills.filter(s => s !== skill));
  };

  const addJobRole = () => {
    if (newJobRole.trim() && !jobRoles.includes(newJobRole.trim())) {
      setJobRoles([...jobRoles, newJobRole.trim()]);
      setNewJobRole('');
    }
  };

  const removeJobRole = (role: string) => {
    setJobRoles(jobRoles.filter(r => r !== role));
  };

  const updateJudgingCriteria = (criteria: string, value: number) => {
    setFormData(prev => ({
      ...prev,
      judging_criteria: {
        ...prev.judging_criteria,
        [criteria]: value
      }
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      const token = localStorage.getItem('token');
      
      // Helper to convert local datetime string to ISO string
      const toISODateString = (dateString: string) => {
        if (!dateString) return null;
        const date = new Date(dateString);
        return isNaN(date.getTime()) ? null : date.toISOString();
      };
      
      const formattedData = {
        ...formData,
        start_date: toISODateString(formData.start_date),
        end_date: toISODateString(formData.end_date),
        registration_deadline: toISODateString(formData.registration_deadline),
        submission_deadline: toISODateString(formData.submission_deadline),
        prize_pool: formData.prize_pool ? parseFloat(formData.prize_pool) : null,
        tracks,
        required_skills: skills,
        job_roles: jobRoles,
      };

      const response = await fetch(`/api/hackathons/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formattedData),
      });

      const data = await response.json();
      if (data.success) {
        toast.success('Hackathon updated successfully!');
        router.push(`/organizer/hackathons/${id}`);
      } else {
        throw new Error(data.error || 'Failed to update hackathon');
      }
    } catch (error) {
      console.error('Error updating hackathon:', error);
      toast.error('Failed to update hackathon');
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!window.confirm('Are you sure you want to publish this hackathon?')) return;
    
    setSaving(true);
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/hackathons/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          ...formData, 
          status: 'PUBLISHED',
          tracks,
          required_skills: skills,
          job_roles: jobRoles,
        }),
      });

      const data = await response.json();
      if (data.success) {
        toast.success('Hackathon published successfully!');
        router.push(`/organizer/hackathons/${id}`);
      } else {
        throw new Error(data.error || 'Failed to publish hackathon');
      }
    } catch (error) {
      console.error('Error publishing hackathon:', error);
      toast.error('Failed to publish hackathon');
    } finally {
      setSaving(false);
    }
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
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Edit Hackathon</h1>
          <p className="text-gray-600">Update the details of your hackathon</p>
        </div>

        <form onSubmit={handleSubmit}>
          <Tabs defaultValue="basic" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="basic">Basic Info</TabsTrigger>
              <TabsTrigger value="details">Details</TabsTrigger>
              <TabsTrigger value="tracks">Tracks & Skills</TabsTrigger>
              <TabsTrigger value="judging">Judging</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Basic Information</CardTitle>
                  <CardDescription>
                    Essential details about your hackathon
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="title">Hackathon Title *</Label>
                    <Input
                      id="title"
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      placeholder="AI Innovation Challenge 2025"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description *</Label>
                    <Textarea
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      placeholder="Describe your hackathon, its goals, and what participants can expect..."
                      rows={4}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="theme">Theme</Label>
                    <Input
                      id="theme"
                      name="theme"
                      value={formData.theme}
                      onChange={handleChange}
                      placeholder="e.g., Artificial Intelligence, Sustainability, FinTech"
                    />
                  </div>

                  <div className="space-y-4">
                    <Label>Hackathon Mode *</Label>
                    <RadioGroup
                      value={formData.mode}
                      onValueChange={(value) => setFormData(prev => ({ ...prev, mode: value as 'NORMAL' | 'HIRING' }))}
                      className="grid grid-cols-1 md:grid-cols-2 gap-4"
                    >
                      <div className="flex items-center space-x-2 border rounded-lg p-4">
                        <RadioGroupItem value="NORMAL" id="normal" />
                        <div className="flex items-center space-x-2">
                          <Trophy className="h-5 w-5 text-purple-600" />
                          <div>
                            <Label htmlFor="normal" className="font-medium">Innovation Hackathon</Label>
                            <p className="text-sm text-gray-500">Focus on building innovative solutions</p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 border rounded-lg p-4">
                        <RadioGroupItem value="HIRING" id="hiring" />
                        <div className="flex items-center space-x-2">
                          <Briefcase className="h-5 w-5 text-blue-600" />
                          <div>
                            <Label htmlFor="hiring" className="font-medium">Hiring Hackathon</Label>
                            <p className="text-sm text-gray-500">Recruit talented developers</p>
                          </div>
                        </div>
                      </div>
                    </RadioGroup>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="details" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Event Details</CardTitle>
                  <CardDescription>
                    Timeline, location, and participation details
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="start_date">Start Date & Time *</Label>
                      <Input
                        id="start_date"
                        name="start_date"
                        type="datetime-local"
                        value={formData.start_date}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="end_date">End Date & Time *</Label>
                      <Input
                        id="end_date"
                        name="end_date"
                        type="datetime-local"
                        value={formData.end_date}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="registration_deadline">Registration Deadline *</Label>
                      <Input
                        id="registration_deadline"
                        name="registration_deadline"
                        type="datetime-local"
                        value={formData.registration_deadline}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="submission_deadline">Submission Deadline *</Label>
                      <Input
                        id="submission_deadline"
                        name="submission_deadline"
                        type="datetime-local"
                        value={formData.submission_deadline}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="min_team_size">Minimum Team Size</Label>
                      <Input
                        id="min_team_size"
                        name="min_team_size"
                        type="number"
                        min="1"
                        value={formData.min_team_size}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="max_team_size">Maximum Team Size</Label>
                      <Input
                        id="max_team_size"
                        name="max_team_size"
                        type="number"
                        min="1"
                        value={formData.max_team_size}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="is_online"
                        checked={formData.is_online}
                        onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_online: checked }))}
                      />
                      <Label htmlFor="is_online">This is an online event</Label>
                    </div>

                    {!formData.is_online && (
                      <div className="space-y-2">
                        <Label htmlFor="location">Location</Label>
                        <Input
                          id="location"
                          name="location"
                          value={formData.location}
                          onChange={handleChange}
                          placeholder="e.g., San Francisco, CA or Online"
                        />
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="prize_pool">Prize Pool ($)</Label>
                    <Input
                      id="prize_pool"
                      name="prize_pool"
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.prize_pool}
                      onChange={handleChange}
                      placeholder="e.g., 10000.00"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="rules">Rules & Guidelines</Label>
                    <Textarea
                      id="rules"
                      name="rules"
                      value={formData.rules}
                      onChange={handleChange}
                      placeholder="List the rules and guidelines for participants..."
                      rows={4}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="company_profile">Company/Organization Profile</Label>
                    <Textarea
                      id="company_profile"
                      name="company_profile"
                      value={formData.company_profile}
                      onChange={handleChange}
                      placeholder="Tell participants about your company or organization..."
                      rows={4}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="tracks" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Tracks & Skills</CardTitle>
                  <CardDescription>
                    Define the tracks and skills for your hackathon
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Hackathon Tracks</Label>
                      <div className="flex gap-2">
                        <Input
                          value={newTrack}
                          onChange={(e) => setNewTrack(e.target.value)}
                          placeholder="e.g., Web3, AI/ML, Mobile"
                        />
                        <Button type="button" onClick={addTrack}>
                          <Plus className="h-4 w-4 mr-2" /> Add Track
                        </Button>
                      </div>
                      {tracks.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {tracks.map((track) => (
                            <Badge key={track} variant="outline" className="flex items-center gap-1">
                              {track}
                              <button
                                type="button"
                                onClick={() => removeTrack(track)}
                                className="text-muted-foreground hover:text-foreground"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label>Required Skills</Label>
                      <div className="flex gap-2">
                        <Input
                          value={newSkill}
                          onChange={(e) => setNewSkill(e.target.value)}
                          placeholder="e.g., React, Python, Solidity"
                        />
                        <Button type="button" onClick={addSkill}>
                          <Plus className="h-4 w-4 mr-2" /> Add Skill
                        </Button>
                      </div>
                      {skills.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {skills.map((skill) => (
                            <Badge key={skill} variant="outline" className="flex items-center gap-1">
                              {skill}
                              <button
                                type="button"
                                onClick={() => removeSkill(skill)}
                                className="text-muted-foreground hover:text-foreground"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>

                    {formData.mode === 'HIRING' && (
                      <div className="space-y-2">
                        <Label>Job Roles</Label>
                        <div className="flex gap-2">
                          <Input
                            value={newJobRole}
                            onChange={(e) => setNewJobRole(e.target.value)}
                            placeholder="e.g., Frontend Developer, Data Scientist"
                          />
                          <Button type="button" onClick={addJobRole}>
                            <Plus className="h-4 w-4 mr-2" /> Add Role
                          </Button>
                        </div>
                        {jobRoles.length > 0 && (
                          <div className="flex flex-wrap gap-2 mt-2">
                            {jobRoles.map((role) => (
                              <Badge key={role} variant="outline" className="flex items-center gap-1">
                                {role}
                                <button
                                  type="button"
                                  onClick={() => removeJobRole(role)}
                                  className="text-muted-foreground hover:text-foreground"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="judging" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Judging Criteria</CardTitle>
                  <CardDescription>
                    Define how submissions will be evaluated (must total 100%)
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="innovation">Innovation ({formData.judging_criteria.innovation}%)</Label>
                      <Input
                        id="innovation"
                        type="range"
                        min="0"
                        max="100"
                        value={formData.judging_criteria.innovation}
                        onChange={(e) => updateJudgingCriteria('innovation', parseInt(e.target.value))}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="technical_implementation">Technical Implementation ({formData.judging_criteria.technical_implementation}%)</Label>
                      <Input
                        id="technical_implementation"
                        type="range"
                        min="0"
                        max="100"
                        value={formData.judging_criteria.technical_implementation}
                        onChange={(e) => updateJudgingCriteria('technical_implementation', parseInt(e.target.value))}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="user_experience">User Experience ({formData.judging_criteria.user_experience}%)</Label>
                      <Input
                        id="user_experience"
                        type="range"
                        min="0"
                        max="100"
                        value={formData.judging_criteria.user_experience}
                        onChange={(e) => updateJudgingCriteria('user_experience', parseInt(e.target.value))}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="presentation">Presentation ({formData.judging_criteria.presentation}%)</Label>
                      <Input
                        id="presentation"
                        type="range"
                        min="0"
                        max="100"
                        value={formData.judging_criteria.presentation}
                        onChange={(e) => updateJudgingCriteria('presentation', parseInt(e.target.value))}
                      />
                    </div>

                    <div className="pt-4 border-t">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">Total</span>
                        <span className="text-sm font-mono">
                          {Object.values(formData.judging_criteria).reduce((a, b) => a + b, 0)}%
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          <div className="mt-8 flex justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={saving}
            >
              Cancel
            </Button>
            
            <div className="space-x-4">
              <Button
                type="submit"
                disabled={saving}
              >
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Save Changes'
                )}
              </Button>
              
              {formData.status === 'DRAFT' && (
                <Button
                  type="button"
                  onClick={handlePublish}
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Publishing...
                    </>
                  ) : (
                    'Publish Hackathon'
                  )}
                </Button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
