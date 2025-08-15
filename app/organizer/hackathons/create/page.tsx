'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth/AuthProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Calendar, 
  Clock, 
  DollarSign, 
  Users, 
  MapPin, 
  Trophy, 
  Briefcase,
  Plus,
  X,
  Loader2,
  ArrowLeft,
  Target,
  Shield,
  Award,
  Building
} from 'lucide-react';
import { toast } from 'sonner';

export default function CreateHackathonPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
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
    mode: 'normal',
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      
      // Format dates to ISO string
      const formattedData = {
        ...formData,
        start_date: formData.start_date ? new Date(formData.start_date).toISOString() : null,
        end_date: formData.end_date ? new Date(formData.end_date).toISOString() : null,
        registration_deadline: formData.registration_deadline ? new Date(formData.registration_deadline).toISOString() : null,
        submission_deadline: formData.submission_deadline ? new Date(formData.submission_deadline).toISOString() : null,
        prize_pool: formData.prize_pool ? parseFloat(formData.prize_pool) : null,
        tracks,
        required_skills: skills,
        job_roles: jobRoles,
      };

      const response = await fetch('/api/hackathons', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formattedData),
      });

      const data = await response.json();
      if (data.success) {
        toast.success('Hackathon created successfully!');
        router.push('/organizer');
      } else {
        setError(data.error || 'Failed to create hackathon');
      }
    } catch (error) {
      console.error('Error creating hackathon:', error);
      setError('Failed to create hackathon');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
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

  if (!user || user.role.toLowerCase() !== 'organizer') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card>
          <CardContent className="text-center py-8">
            <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
            <p className="text-muted-foreground">Only organizers can create hackathons.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <Button 
            variant="ghost" 
            className="mb-4 pl-0"
            onClick={() => router.push('/organizer')}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>
          <h1 className="text-3xl font-bold text-foreground">Create New Hackathon</h1>
          <p className="text-muted-foreground mt-2">Set up your hackathon with all the details participants need</p>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Basic Information
              </CardTitle>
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="theme">Theme</Label>
                  <Input
                    id="theme"
                    name="theme"
                    value={formData.theme}
                    onChange={handleChange}
                    placeholder="e.g., AI, Sustainability, FinTech"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="prize_pool">Prize Pool (USD)</Label>
                  <Input
                    id="prize_pool"
                    name="prize_pool"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.prize_pool}
                    onChange={handleChange}
                    placeholder="10000"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <Label>Hackathon Type *</Label>
                <RadioGroup
                  value={formData.mode}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, mode: value }))}
                  className="grid grid-cols-1 md:grid-cols-2 gap-4"
                >
                  <div className="flex items-center space-x-3 border rounded-lg p-4 hover:bg-accent/50 transition-colors">
                    <RadioGroupItem value="normal" id="normal" />
                    <div className="flex items-center space-x-3 flex-1">
                      <Trophy className="h-5 w-5 text-purple-600" />
                      <div>
                        <Label htmlFor="normal" className="font-medium cursor-pointer">Innovation Hackathon</Label>
                        <p className="text-sm text-muted-foreground">Focus on building innovative solutions</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 border rounded-lg p-4 hover:bg-accent/50 transition-colors">
                    <RadioGroupItem value="hiring" id="hiring" />
                    <div className="flex items-center space-x-3 flex-1">
                      <Briefcase className="h-5 w-5 text-blue-600" />
                      <div>
                        <Label htmlFor="hiring" className="font-medium cursor-pointer">Hiring Hackathon</Label>
                        <p className="text-sm text-muted-foreground">Recruit talented developers</p>
                      </div>
                    </div>
                  </div>
                </RadioGroup>
              </div>
            </CardContent>
          </Card>

          {/* Event Schedule */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Event Schedule
              </CardTitle>
              <CardDescription>
                Set your hackathon timeline and deadlines
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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

                <div className="space-y-2">
                  <Label htmlFor="start_date">Event Start *</Label>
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
                  <Label htmlFor="end_date">Event End *</Label>
                  <Input
                    id="end_date"
                    name="end_date"
                    type="datetime-local"
                    value={formData.end_date}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Event Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Event Configuration
              </CardTitle>
              <CardDescription>
                Location and team size settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <Switch
                    id="is_online"
                    checked={formData.is_online}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_online: checked }))}
                  />
                  <Label htmlFor="is_online" className="font-medium">Online Event</Label>
                </div>

                {!formData.is_online && (
                  <div className="space-y-2">
                    <Label htmlFor="location">Event Location *</Label>
                    <Input
                      id="location"
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      placeholder="City, Country or Venue Address"
                      required={!formData.is_online}
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="min_team_size">Minimum Team Size</Label>
                  <Input
                    id="min_team_size"
                    name="min_team_size"
                    type="number"
                    min="1"
                    max="10"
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
                    max="10"
                    value={formData.max_team_size}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tracks and Skills */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5" />
                Tracks & Skills
              </CardTitle>
              <CardDescription>
                Define competition tracks and required skills (optional)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <Label>Competition Tracks</Label>
                <div className="flex gap-2">
                  <Input
                    value={newTrack}
                    onChange={(e) => setNewTrack(e.target.value)}
                    placeholder="e.g., AI/ML, Web Development, Mobile Apps"
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTrack())}
                  />
                  <Button type="button" onClick={addTrack} variant="outline" size="icon">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                {tracks.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {tracks.map((track) => (
                      <Badge key={track} variant="secondary" className="flex items-center gap-1 px-3 py-1">
                        {track}
                        <X 
                          className="h-3 w-3 cursor-pointer hover:text-destructive" 
                          onClick={() => removeTrack(track)}
                        />
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <Separator />

              <div className="space-y-4">
                <Label>Required Skills</Label>
                <div className="flex gap-2">
                  <Input
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    placeholder="e.g., JavaScript, Python, React, Node.js"
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                  />
                  <Button type="button" onClick={addSkill} variant="outline" size="icon">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                {skills.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {skills.map((skill) => (
                      <Badge key={skill} variant="outline" className="flex items-center gap-1 px-3 py-1">
                        {skill}
                        <X 
                          className="h-3 w-3 cursor-pointer hover:text-destructive" 
                          onClick={() => removeSkill(skill)}
                        />
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              {formData.mode === 'hiring' && (
                <>
                  <Separator />
                  <div className="space-y-4">
                    <Label>Available Job Roles</Label>
                    <div className="flex gap-2">
                      <Input
                        value={newJobRole}
                        onChange={(e) => setNewJobRole(e.target.value)}
                        placeholder="e.g., Full Stack Developer, Backend Engineer"
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addJobRole())}
                      />
                      <Button type="button" onClick={addJobRole} variant="outline" size="icon">
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    {jobRoles.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {jobRoles.map((role) => (
                          <Badge key={role} variant="default" className="flex items-center gap-1 px-3 py-1">
                            {role}
                            <X 
                              className="h-3 w-3 cursor-pointer hover:text-destructive-foreground" 
                              onClick={() => removeJobRole(role)}
                            />
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Rules and Guidelines */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Rules & Guidelines
              </CardTitle>
              <CardDescription>
                Set rules, judging criteria, and company information
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="rules">Rules & Guidelines</Label>
                <Textarea
                  id="rules"
                  name="rules"
                  value={formData.rules}
                  onChange={handleChange}
                  placeholder="Specify the rules, guidelines, and requirements for participants..."
                  rows={4}
                />
              </div>

              {formData.mode === 'hiring' && (
                <div className="space-y-2">
                  <Label htmlFor="company_profile">Company Profile</Label>
                  <Textarea
                    id="company_profile"
                    name="company_profile"
                    value={formData.company_profile}
                    onChange={handleChange}
                    placeholder="Tell participants about your company, culture, and what makes it a great place to work..."
                    rows={4}
                  />
                </div>
              )}

              <Separator />

              <div className="space-y-4">
                <Label>Judging Criteria</Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {Object.entries(formData.judging_criteria).map(([criteria, weight]) => (
                    <div key={criteria} className="flex items-center justify-between p-3 border rounded-lg">
                      <Label className="capitalize text-sm">{criteria.replace('_', ' ')}</Label>
                      <div className="flex items-center space-x-2">
                        <Input
                          type="number"
                          min="0"
                          max="100"
                          value={weight}
                          onChange={(e) => updateJudgingCriteria(criteria, parseInt(e.target.value) || 0)}
                          className="w-16 h-8 text-center"
                        />
                        <span className="text-sm text-muted-foreground">%</span>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="text-sm text-center p-3 bg-muted/50 rounded-lg">
                  Total: {Object.values(formData.judging_criteria).reduce((sum, weight) => sum + weight, 0)}%
                  {Object.values(formData.judging_criteria).reduce((sum, weight) => sum + weight, 0) !== 100 && (
                    <span className="text-destructive ml-2">
                      (Should total 100%)
                    </span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Form Actions */}
          <div className="flex flex-col sm:flex-row justify-between gap-4 pt-6">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => router.push('/organizer')}
              className="sm:w-auto"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={loading || Object.values(formData.judging_criteria).reduce((sum, weight) => sum + weight, 0) !== 100}
              className="sm:w-auto"
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Hackathon
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
