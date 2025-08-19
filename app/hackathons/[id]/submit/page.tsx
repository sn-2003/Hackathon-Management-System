"use client"

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/components/auth/AuthProvider'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { SubmissionForm } from '@/components/submissions/SubmissionForm'
import { 
  ArrowLeft, 
  AlertCircle, 
  CheckCircle, 
  Clock,
  Trophy,
  Users
} from 'lucide-react'
import { toast } from 'sonner'

export default function SubmitProjectPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const router = useRouter()
  const [hackathon, setHackathon] = useState<any>(null)
  const [team, setTeam] = useState<any>(null)
  const [registration, setRegistration] = useState<any>(null)
  const [existingSubmission, setExistingSubmission] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (id && user) {
      fetchData()
    }
  }, [id, user])

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token')
      
      // Fetch hackathon details
      const hackathonResponse = await fetch(`/api/hackathons/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const hackathonData = await hackathonResponse.json()
      
      if (!hackathonData.success) {
        toast.error('Hackathon not found')
        router.push('/hackathons')
        return
      }
      
      setHackathon(hackathonData.data)

      // Fetch user's registration
      const registrationResponse = await fetch(`/api/hackathons/${id}/registration`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const registrationData = await registrationResponse.json()
      
      if (!registrationData.success) {
        toast.error('You are not registered for this hackathon')
        router.push(`/hackathons/${id}`)
        return
      }
      
      setRegistration(registrationData.data)

      // Fetch team details if user has a team
      if (registrationData.data.teamId) {
        const teamResponse = await fetch(`/api/teams/${registrationData.data.teamId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        const teamData = await teamResponse.json()
        
        if (teamData.success) {
          setTeam(teamData.data)
          
          // Check for existing submission
          const existingSubmissions = teamData.data.submissions || []
          const hackathonSubmission = existingSubmissions.find((sub: any) => sub.hackathonId === parseInt(id as string))
          if (hackathonSubmission) {
            setExistingSubmission(hackathonSubmission)
          }
        }
      }
    } catch (error) {
      console.error('Error fetching data:', error)
      toast.error('Failed to load submission data')
      router.push('/participant')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmissionSuccess = (submission: any) => {
    toast.success('Project submitted successfully!')
    router.push(`/participant/hackathons/${id}`)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container max-w-4xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-muted rounded w-1/4"></div>
            <div className="h-64 bg-muted rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  if (!hackathon || !registration) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card>
          <CardContent className="text-center py-8">
            <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
            <p className="text-muted-foreground">You need to be registered for this hackathon to submit a project.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!team) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container max-w-4xl mx-auto px-4 py-8">
          <Button 
            variant="ghost" 
            className="mb-6 pl-0"
            onClick={() => router.back()}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          
          <Card>
            <CardContent className="text-center py-12">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">Team Required</h2>
              <p className="text-muted-foreground mb-6">
                You need to be part of a team to submit a project for this hackathon.
              </p>
              <Button onClick={() => router.push(`/participant/hackathons/${id}`)}>
                <Users className="mr-2 h-4 w-4" />
                Join or Create Team
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // Check if submission deadline has passed
  const submissionDeadline = new Date(hackathon.submissionDeadline)
  const now = new Date()
  const deadlinePassed = now > submissionDeadline

  if (deadlinePassed && !existingSubmission?.isFinal) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container max-w-4xl mx-auto px-4 py-8">
          <Button 
            variant="ghost" 
            className="mb-6 pl-0"
            onClick={() => router.back()}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          
          <Card>
            <CardContent className="text-center py-12">
              <Clock className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">Submission Deadline Passed</h2>
              <p className="text-muted-foreground mb-4">
                The submission deadline for this hackathon was {submissionDeadline.toLocaleDateString()}.
              </p>
              <p className="text-muted-foreground">
                You can no longer submit or modify your project.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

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
            Back to Hackathon
          </Button>
          
          <div className="space-y-2">
            <h1 className="text-3xl font-bold">Submit Your Project</h1>
            <p className="text-muted-foreground">{hackathon.title}</p>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                <span className="text-sm">Team: {team.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span className="text-sm">
                  Deadline: {submissionDeadline.toLocaleDateString()} at {submissionDeadline.toLocaleTimeString()}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Existing Submission Alert */}
        {existingSubmission && (
          <Alert className="mb-6">
            {existingSubmission.isFinal ? (
              <>
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Final submission completed!</strong> Your project "{existingSubmission.title}" has been submitted. 
                  You can view it but cannot make changes after the deadline.
                </AlertDescription>
              </>
            ) : (
              <>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Draft found:</strong> You have a saved draft for this hackathon. 
                  Continue editing or submit your final project.
                </AlertDescription>
              </>
            )}
          </Alert>
        )}

        {/* Submission Form */}
        <SubmissionForm
          hackathonId={parseInt(id as string)}
          teamId={team.id}
          hackathon={hackathon}
          team={team}
          existingSubmission={existingSubmission}
          onSuccess={handleSubmissionSuccess}
        />
      </div>
    </div>
  )
}