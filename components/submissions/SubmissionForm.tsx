"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Progress } from '@/components/ui/progress'
import { FileUpload } from './FileUpload'
import { 
  Save, 
  Send, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  Trophy,
  Target,
  Users,
  Loader2,
  ArrowRight,
  ArrowLeft
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface SubmissionFormProps {
  hackathonId: number
  teamId: number
  hackathon?: any
  team?: any
  existingSubmission?: any
  onSuccess?: (submission: any) => void
}

export function SubmissionForm({ 
  hackathonId, 
  teamId, 
  hackathon, 
  team, 
  existingSubmission,
  onSuccess 
}: SubmissionFormProps) {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(0)
  const [saving, setSaving] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submissionId, setSubmissionId] = useState<number | null>(existingSubmission?.id || null)
  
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

  const steps = [
    { id: 'basic', title: 'Basic Information', description: 'Project title and description' },
    { id: 'technical', title: 'Technical Details', description: 'Tech stack and implementation' },
    { id: 'files', title: 'Files & Media', description: 'Upload project files and demo' },
    { id: 'review', title: 'Review & Submit', description: 'Final review before submission' }
  ]

  useEffect(() => {
    if (existingSubmission) {
      setFormData({
        title: existingSubmission.title || '',
        description: existingSubmission.description || '',
        demo_url: existingSubmission.demoUrl || '',
        github_url: existingSubmission.githubUrl || '',
        tech_stack: Array.isArray(existingSubmission.techStack) 
          ? existingSubmission.techStack.join(', ') 
          : '',
        challenges_faced: existingSubmission.challengesFaced || '',
        future_scope: existingSubmission.futureScope || '',
        track: existingSubmission.track || ''
      })
    }
  }, [existingSubmission])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const getStepValidation = (step: number) => {
    switch (step) {
      case 0:
        return formData.title.trim().length > 0 && formData.description.trim().length > 0
      case 1:
        return formData.tech_stack.trim().length > 0
      case 2:
        return true // Files are optional
      case 3:
        return true // Review step
      default:
        return false
    }
  }

  const nextStep = () => {
    if (currentStep < steps.length - 1 && getStepValidation(currentStep)) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const saveDraft = async () => {
    setSaving(true)
    try {
      const token = localStorage.getItem('token')
      const endpoint = submissionId 
        ? `/api/submissions/${submissionId}`
        : '/api/submissions/create'
      
      const method = submissionId ? 'PUT' : 'POST'
      
      const response = await fetch(endpoint, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          hackathon_id: hackathonId,
          team_id: teamId,
          ...formData,
          tech_stack: formData.tech_stack.split(',').map(s => s.trim()).filter(s => s),
          is_final: false
        })
      })

      const data = await response.json()
      if (data.success) {
        if (!submissionId) {
          setSubmissionId(data.data.id)
        }
        toast.success('Draft saved successfully')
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
    if (!getStepValidation(0) || !getStepValidation(1)) {
      toast.error('Please complete all required fields')
      return
    }

    if (!window.confirm('Are you sure you want to submit your final project? This action cannot be undone after the deadline.')) {
      return
    }

    setSubmitting(true)
    try {
      const token = localStorage.getItem('token')
      const endpoint = submissionId 
        ? `/api/submissions/${submissionId}`
        : '/api/submissions/create'
      
      const method = submissionId ? 'PUT' : 'POST'
      
      const response = await fetch(endpoint, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          hackathon_id: hackathonId,
          team_id: teamId,
          ...formData,
          tech_stack: formData.tech_stack.split(',').map(s => s.trim()).filter(s => s),
          is_final: true
        })
      })

      const data = await response.json()
      if (data.success) {
        toast.success('Project submitted successfully!')
        onSuccess?.(data.data)
        router.push(`/participant/hackathons/${hackathonId}`)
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

  const getTimeRemaining = (): {
    days: number
    hours: number
    minutes: number
    seconds: number
    expired: boolean
  } => {
    const defaultTime = {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      expired: true
    }

    if (!hackathon?.submissionDeadline) return defaultTime
    
    const now = new Date()
    const deadline = new Date(hackathon.submissionDeadline)
    const diff = deadline.getTime() - now.getTime()
    
    if (diff <= 0) return { ...defaultTime, expired: true }
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    const seconds = Math.floor((diff % (1000 * 60)) / 1000)
    
    return { days, hours, minutes, seconds, expired: false }
  }

  const [timeRemaining, setTimeRemaining] = useState<{
    days: number
    hours: number
    minutes: number
    seconds: number
    expired: boolean
  }>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    expired: false
  })

  useEffect(() => {
    const intervalId = setInterval(() => {
      const newTimeRemaining = getTimeRemaining()
      if (newTimeRemaining) {
        setTimeRemaining(newTimeRemaining)
      }
    }, 1000)

    return () => clearInterval(intervalId)
  }, [hackathon])

  return (
    <div className="space-y-6">
      {/* Progress Header */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-playfair font-semibold text-xl">{steps[currentStep].title}</h3>
            <p className="text-sm text-muted-foreground">{steps[currentStep].description}</p>
          </div>
          <div className="flex items-center gap-4">
            {timeRemaining && !timeRemaining.expired && (
              <div className="text-right">
                <div className="text-sm text-muted-foreground">Time Remaining</div>
                <div className="font-bold text-orange-600">
                  {timeRemaining.days > 0 && `${timeRemaining.days}d `}
                  {timeRemaining.hours}h
                </div>
              </div>
            )}
            <Badge variant="outline" className="px-3 py-1">
              Step {currentStep + 1} of {steps.length}
            </Badge>
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Progress</span>
            <span>{Math.round(((currentStep + 1) / steps.length) * 100)}%</span>
          </div>
          <Progress value={((currentStep + 1) / steps.length) * 100} className="h-2" />
        </div>
        
        <div className="flex items-center gap-2">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center gap-2">
              <div
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors",
                  index <= currentStep
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground border border-border"
                )}
              >
                {index < currentStep ? <CheckCircle className="h-4 w-4" /> : index + 1}
              </div>
              {index < steps.length - 1 && <div className="w-8 h-px bg-border" />}
            </div>
          ))}
        </div>
      </div>

      {/* Deadline Alert */}
      {timeRemaining?.expired && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            The submission deadline has passed. You can no longer submit or modify your project.
          </AlertDescription>
        </Alert>
      )}

      {/* Step Content */}
      <div className="space-y-6">
        {/* Step 1: Basic Information */}
        {currentStep === 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5" />
                Project Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Project Title *</Label>
                <Input
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Enter a compelling project title"
                  className="h-12"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Project Description *</Label>
                <Textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe your project in detail. What problem does it solve? How does it work? What makes it unique?"
                  rows={8}
                  className="resize-none"
                  required
                />
                <p className="text-xs text-muted-foreground">
                  {formData.description.length}/1000 characters recommended
                </p>
              </div>

              {hackathon?.tracks && hackathon.tracks.length > 0 && (
                <div className="space-y-2">
                  <Label htmlFor="track">Competition Track</Label>
                  <select
                    id="track"
                    name="track"
                    value={formData.track}
                    onChange={handleChange}
                    className="flex h-12 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <option value="">Select a track</option>
                    {hackathon.tracks.map((track: string) => (
                      <option key={track} value={track}>{track}</option>
                    ))}
                  </select>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Step 2: Technical Details */}
        {currentStep === 1 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Technical Implementation
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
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
                    className="h-12"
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
                    className="h-12"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="tech_stack">Technology Stack *</Label>
                <Input
                  id="tech_stack"
                  name="tech_stack"
                  value={formData.tech_stack}
                  onChange={handleChange}
                  placeholder="React, Node.js, MongoDB, Python, TensorFlow, etc."
                  className="h-12"
                  required
                />
                <p className="text-xs text-muted-foreground">
                  List the main technologies, frameworks, and tools used (comma-separated)
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="challenges_faced">Challenges & Solutions</Label>
                <Textarea
                  id="challenges_faced"
                  name="challenges_faced"
                  value={formData.challenges_faced}
                  onChange={handleChange}
                  placeholder="What technical challenges did you face? How did you solve them? What did you learn?"
                  rows={5}
                  className="resize-none"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="future_scope">Future Development</Label>
                <Textarea
                  id="future_scope"
                  name="future_scope"
                  value={formData.future_scope}
                  onChange={handleChange}
                  placeholder="How would you extend this project? What features would you add? How would you scale it?"
                  rows={5}
                  className="resize-none"
                />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Files & Media */}
        {currentStep === 2 && (
          <div className="space-y-6">
            {submissionId ? (
              <FileUpload
                submissionId={submissionId}
                existingFiles={existingSubmission ? {
                  pitchDeckUrl: existingSubmission.pitchDeckUrl,
                  demoVideoUrl: existingSubmission.demoVideoUrl,
                  projectFilesUrl: existingSubmission.projectFilesUrl
                } : undefined}
                onUploadComplete={() => {
                  toast.success('Files uploaded successfully!')
                }}
              />
            ) : (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Please save your project details first before uploading files.
                </AlertDescription>
              </Alert>
            )}
          </div>
        )}

        {/* Step 4: Review */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5" />
                  Review Your Submission
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-6">
                  <div>
                    <h4 className="font-semibold mb-2">Project Information</h4>
                    <div className="p-4 bg-accent/5 rounded-lg border space-y-2">
                      <div><strong>Title:</strong> {formData.title}</div>
                      <div><strong>Track:</strong> {formData.track || 'Not selected'}</div>
                      <div><strong>Description:</strong> {formData.description.substring(0, 200)}...</div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">Technical Details</h4>
                    <div className="p-4 bg-accent/5 rounded-lg border space-y-2">
                      <div><strong>Tech Stack:</strong> {formData.tech_stack}</div>
                      <div><strong>Demo URL:</strong> {formData.demo_url || 'Not provided'}</div>
                      <div><strong>GitHub:</strong> {formData.github_url || 'Not provided'}</div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">Team Information</h4>
                    <div className="p-4 bg-accent/5 rounded-lg border">
                      <div className="flex items-center gap-2 mb-2">
                        <Users className="h-4 w-4" />
                        <strong>{team?.name}</strong>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {team?.members?.length || 0} members
                      </div>
                    </div>
                  </div>

                  {existingSubmission && (
                    <div>
                      <h4 className="font-semibold mb-2">Uploaded Files</h4>
                      <div className="space-y-2">
                        {existingSubmission.pitchDeckUrl && (
                          <Badge variant="outline">Pitch Deck ✓</Badge>
                        )}
                        {existingSubmission.demoVideoUrl && (
                          <Badge variant="outline">Demo Video ✓</Badge>
                        )}
                        {existingSubmission.projectFilesUrl && (
                          <Badge variant="outline">Project Files ✓</Badge>
                        )}
                        {!existingSubmission.pitchDeckUrl && !existingSubmission.demoVideoUrl && !existingSubmission.projectFilesUrl && (
                          <p className="text-sm text-muted-foreground">No files uploaded</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Final Submission:</strong> Once you submit your final project, you won't be able to make changes after the deadline. 
                    Make sure all information is accurate and complete.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex justify-between pt-6">
        <div>
          {currentStep > 0 ? (
            <Button type="button" variant="outline" onClick={prevStep} className="bg-transparent">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
          ) : (
            <Button type="button" variant="outline" onClick={() => router.back()} className="bg-transparent">
              Cancel
            </Button>
          )}
        </div>

        <div className="flex gap-3">
          {/* Save Draft Button */}
          <Button 
            variant="outline" 
            onClick={saveDraft}
            disabled={saving || timeRemaining?.expired}
            className="bg-transparent"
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

          {/* Next/Submit Button */}
          {currentStep < steps.length - 1 ? (
            <Button
              onClick={nextStep}
              disabled={!getStepValidation(currentStep)}
              className="bg-gradient-primary hover:opacity-90"
            >
              Continue
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <Button
              onClick={submitFinal}
              disabled={submitting || !getStepValidation(0) || !getStepValidation(1) || timeRemaining?.expired}
              className="bg-gradient-to-r from-green-600 to-emerald-600 hover:opacity-90"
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
          )}
        </div>
      </div>
    </div>
  )
}