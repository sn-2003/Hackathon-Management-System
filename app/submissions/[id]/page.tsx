"use client"

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/components/auth/AuthProvider'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { FileUpload } from '@/components/submissions/FileUpload'
import { 
  Save, 
  Send, 
  ArrowLeft, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  Users,
  Calendar,
  Trophy,
  Target,
  Loader2
} from 'lucide-react'
import { toast } from 'sonner'

export default function SubmissionPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const router = useRouter()
  const [submission, setSubmission] = useState<any>(null)
  const [hackathon, setHackathon] = useState<any>(null)
  const [team, setTeam] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    demo_url: '',
    github_url: '',
    tech_stack: '',
    challenges_faced: '',
    future_scope: '',
    track: ''
  })

  useEffect(() => {
    if (id) {
      fetchSubmissionData()
    }
  }, [id])

  const fetchSubmissionData = async () => {
    try {
      const token = localStorage.getItem('token')
      
      // Fetch submission details
      const response = await fetch(`/api/submissions/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      
      const data = await response.json()
      if (data.success) {
        setSubmission(data.data)
        setHackathon(data.data.hackathon)
        setTeam(data.data.team)
        
        // Populate form with existing data
        setFormData({
          title: data.data.title || '',
          description: data.data.description || '',
          demo_url: data.data.demoUrl || '',
          github_url: data.data.githubUrl || '',
          tech_stack: Array.isArray(data.data.techStack) ? data.data.techStack.join(', ') : '',
          challenges_faced: data.data.challengesFaced || '',
          future_scope: data.data.futureScope || '',
          track: data.data.track || ''
        })
      } else {
        toast.error(data.error || 'Failed to load submission')
        router.push('/participant')
      }
    } catch (error) {
      console.error('Error fetching submission:', error)
      toast.error('Failed to load submission')
      router.push('/participant')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const saveDraft = async () => {
    setSaving(true)
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/submissions/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          tech_stack: formData.tech_stack.split(',').map(s => s.trim()).filter(s => s),
          is_final: false
        })
      })

      const data = await response.json()
      if (data.success) {
        toast.success('Draft saved successfully')
        setSubmission(data.data)
      } else {
        toast.error(data.error || 'Failed to save draft')
      }
    } catch (error) {
      console.error('Error saving draft:', error)
      toast.error('Failed to save draft')
    } finally {
      setSaving(false)
    }
  }

  const submitFinal = async () => {
    // Validate required fields
    if (!formData.title || !formData.description) {
      toast.error('Please fill in all required fields')
      return
    }

    if (!window.confirm('Are you sure you want to submit your final project? This action cannot be undone.')) {
      return
    }

    setSubmitting(true)
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/submissions/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          tech_stack: formData.tech_stack.split(',').map(s => s.trim()).filter(s => s),
          is_final: true
        })
      })

      const data = await response.json()
      if (data.success) {
        toast.success('Project submitted successfully!')
        setSubmission(data.data)
        router.push(`/participant/hackathons/${hackathon.id}`)
      } else {
        toast.error(data.error || 'Failed to submit project')
      }
    } catch (error) {
      console.error('Error submitting project:', error)
      toast.error('Failed to submit project')
    } finally {
      setSubmitting(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getTimeRemaining = () => {
    if (!hackathon?.submissionDeadline) return null
    
    const now = new Date()
    const deadline = new Date(hackathon.submissionDeadline)
    const diff = deadline.getTime() - now.getTime()
    
    if (diff <= 0) return { expired: true }
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    
    return { days, hours, minutes, expired: false }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container max-w-4xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-muted rounded w-1/4"></div>
            <div className="h-64 bg-muted rounded"></div>
            <div className="h-32 bg-muted rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  if (!submission || !hackathon || !team) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card>
          <CardContent className="text-center py-8">
            <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Submission Not Found</h2>
            <p className="text-muted-foreground">The submission you're looking for doesn't exist or you don't have access to it.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const timeRemaining = getTimeRemaining()
  const canEdit = !submission.isFinal && (!timeRemaining?.expired)

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Button 
            variant="ghost" 
            className="mb-4 pl-0"
            onClick={() => router.back()}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">{hackathon.title}</h1>
              <div className="flex items-center gap-4">
                <Badge className="bg-blue-100 text-blue-800">
                  <Trophy className="h-3 w-3 mr-1" />
                  Team: {team.name}
                </Badge>
                {submission.isFinal ? (
                  <Badge className="bg-green-100 text-green-800">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Final Submission
                  </Badge>
                ) : (
                  <Badge variant="outline">
                    <Clock className="h-3 w-3 mr-1" />
                    Draft
                  </Badge>
                )}
              </div>
            </div>
            
            {timeRemaining && !timeRemaining.expired && (
              <Card className="p-4 text-center">
                <div className="text-sm text-muted-foreground mb-1">Time Remaining</div>
                <div className="font-bold text-lg">
                  {timeRemaining?.days && timeRemaining.days > 0 ? `${timeRemaining.days}d ` : ''}
                  {timeRemaining?.hours && timeRemaining.hours > 0 ? `${timeRemaining.hours}h ` : ''}
                  {timeRemaining?.minutes ?? 0}m
                </div>
              </Card>
            )}
          </div>
        </div>

        {/* Deadline Alert */}
        {timeRemaining?.expired && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              The submission deadline has passed. You can no longer edit your submission.
            </AlertDescription>
          </Alert>
        )}

        {/* Main Content */}
        <Tabs defaultValue="details" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="details">Project Details</TabsTrigger>
            <TabsTrigger value="files">Files & Media</TabsTrigger>
            <TabsTrigger value="team">Team Info</TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Project Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="title">Project Title *</Label>
                    <Input
                      id="title"
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      placeholder="Enter your project title"
                      disabled={!canEdit}
                      required
                    />
                  </div>
                  
                  {hackathon.tracks && hackathon.tracks.length > 0 && (
                    <div className="space-y-2">
                      <Label htmlFor="track">Track</Label>
                      <select
                        id="track"
                        name="track"
                        value={formData.track}
                        onChange={handleChange}
                        disabled={!canEdit}
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <option value="">Select a track</option>
                        {hackathon.tracks.map((track: string) => (
                          <option key={track} value={track}>{track}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Project Description *</Label>
                  <Textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Describe your project, its purpose, key features, and impact..."
                    rows={6}
                    disabled={!canEdit}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="demo_url">Live Demo URL</Label>
                    <Input
                      id="demo_url"
                      name="demo_url"
                      type="url"
                      value={formData.demo_url}
                      onChange={handleChange}
                      placeholder="https://your-demo.com"
                      disabled={!canEdit}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="github_url">GitHub Repository</Label>
                    <Input
                      id="github_url"
                      name="github_url"
                      type="url"
                      value={formData.github_url}
                      onChange={handleChange}
                      placeholder="https://github.com/username/repo"
                      disabled={!canEdit}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tech_stack">Technology Stack</Label>
                  <Input
                    id="tech_stack"
                    name="tech_stack"
                    value={formData.tech_stack}
                    onChange={handleChange}
                    placeholder="React, Node.js, MongoDB, Python, etc. (comma-separated)"
                    disabled={!canEdit}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="challenges_faced">Challenges Faced</Label>
                  <Textarea
                    id="challenges_faced"
                    name="challenges_faced"
                    value={formData.challenges_faced}
                    onChange={handleChange}
                    placeholder="What challenges did you encounter during development and how did you overcome them?"
                    rows={4}
                    disabled={!canEdit}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="future_scope">Future Development</Label>
                  <Textarea
                    id="future_scope"
                    name="future_scope"
                    value={formData.future_scope}
                    onChange={handleChange}
                    placeholder="How would you extend and improve this project in the future?"
                    rows={4}
                    disabled={!canEdit}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="files" className="space-y-6">
            <FileUpload
              submissionId={id as string}
              existingFiles={{
                pitchDeckUrl: submission.pitchDeckUrl,
                demoVideoUrl: submission.demoVideoUrl,
                projectFilesUrl: submission.projectFilesUrl
              }}
              onUploadComplete={(files) => {
                toast.success('Files uploaded successfully!')
                fetchSubmissionData() // Refresh submission data
              }}
            />
          </TabsContent>

          <TabsContent value="team" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Team Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold mb-2">Team: {team.name}</h4>
                    {team.description && (
                      <p className="text-muted-foreground">{team.description}</p>
                    )}
                  </div>
                  
                  <div>
                    <h4 className="font-semibold mb-3">Team Members ({team.members?.length || 0})</h4>
                    <div className="space-y-2">
                      {team.members?.map((member: any) => (
                        <div key={member.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                              <span className="font-medium text-primary">
                                {(member.user?.fullName || member.name).charAt(0)}
                              </span>
                            </div>
                            <div>
                              <p className="font-medium">{member.user?.fullName || member.name}</p>
                              <p className="text-sm text-muted-foreground">{member.user?.email || member.email}</p>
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
                      <h4 className="font-semibold mb-2">Track</h4>
                      <Badge variant="outline" className="flex items-center gap-1 w-fit">
                        <Target className="h-3 w-3" />
                        {team.track}
                      </Badge>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Action Buttons */}
        {canEdit && (
          <div className="flex flex-col sm:flex-row gap-4 pt-6">
            <Button 
              variant="outline" 
              onClick={saveDraft}
              disabled={saving}
              className="flex-1 bg-transparent"
            >
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Draft
                </>
              )}
            </Button>
            
            <Button 
              onClick={submitFinal}
              disabled={submitting || !formData.title || !formData.description}
              className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:opacity-90"
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Submit Final Project
                </>
              )}
            </Button>
          </div>
        )}

        {/* Submission Guidelines */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Submission Guidelines</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 text-sm">
              <div>
                <h4 className="font-semibold mb-2">Required Information:</h4>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  <li>Project title and comprehensive description</li>
                  <li>Technology stack used in development</li>
                  <li>Challenges faced and solutions implemented</li>
                  <li>Future development plans and scalability</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-semibold mb-2">Recommended Uploads:</h4>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  <li>Pitch deck (PDF or PowerPoint) explaining your solution</li>
                  <li>Demo video (2-5 minutes) showcasing key features</li>
                  <li>Source code archive with setup instructions</li>
                  <li>Screenshots or images of your application</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-semibold mb-2">Judging Criteria:</h4>
                <div className="grid grid-cols-2 gap-4">
                  {hackathon.judgingCriteria && Object.entries(hackathon.judgingCriteria).map(([criteria, weight]) => {
                    const weightValue = typeof weight === 'number' ? weight : 0;
                    return (
                      <div key={criteria} className="flex justify-between">
                        <span className="capitalize">{criteria.replace('_', ' ')}</span>
                        <span className="font-medium">{weightValue}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}