"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  Star, 
  Save, 
  Send, 
  Eye, 
  Github, 
  ExternalLink, 
  Users, 
  Calendar,
  Award,
  Target,
  CheckCircle,
  AlertCircle,
  FileText,
  Video,
  Download
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface Hackathon {
  id: string
  title: string
  judgingCriteria: Record<string, number> // key: criteria name, value: weight (0-100)
  [key: string]: any // Allow other properties
}

interface ScoringInterfaceProps {
  submission: any
  hackathon: Hackathon
  existingScore?: any
  onScoreSubmit: (scoreData: any) => Promise<void>
  onSaveDraft?: (scoreData: any) => Promise<void>
}

export function ScoringInterface({ 
  submission, 
  hackathon, 
  existingScore, 
  onScoreSubmit,
  onSaveDraft 
}: ScoringInterfaceProps) {
  const [scores, setScores] = useState<{ [key: string]: number }>({})
  const [hiringScore, setHiringScore] = useState(0)
  const [feedback, setFeedback] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDraft, setIsDraft] = useState(false)

  useEffect(() => {
    // Initialize scores from existing score or hackathon criteria
    if (existingScore) {
      setScores(existingScore.scores || {})
      setHiringScore(existingScore.hiringScore || 0)
      setFeedback(existingScore.feedback || '')
      setIsDraft(existingScore.isDraft || false)
    } else if (hackathon.judgingCriteria) {
      const initialScores: { [key: string]: number } = {}
      Object.keys(hackathon.judgingCriteria).forEach(criteria => {
        initialScores[criteria] = 0
      })
      setScores(initialScores)
    }
  }, [existingScore, hackathon])

  const updateScore = (criteria: string, value: number) => {
    setScores(prev => ({ ...prev, [criteria]: Math.max(0, Math.min(10, value)) }))
  }

  const calculateWeightedScore = () => {
    if (!hackathon.judgingCriteria) return 0
    
    let totalScore = 0
    Object.entries(hackathon.judgingCriteria).forEach(([criteria, weight]) => {
      const score = scores[criteria] || 0
      totalScore += (score * (weight as number)) / 100
    })
    return Math.round(totalScore * 100) / 100
  }

  const handleSaveDraft = async () => {
    if (!onSaveDraft) return
    
    try {
      await onSaveDraft({
        scores,
        hiringScore: hackathon.mode === 'HIRING' ? hiringScore : null,
        feedback,
        isDraft: true
      })
      setIsDraft(true)
      toast.success('Draft saved successfully')
    } catch (error) {
      toast.error('Failed to save draft')
    }
  }

  const handleSubmitScore = async () => {
    // Validate scores
    const missingScores = Object.keys(hackathon.judgingCriteria || {}).filter(
      criteria => !scores[criteria] || scores[criteria] === 0
    )
    
    if (missingScores.length > 0) {
      toast.error(`Please provide scores for: ${missingScores.join(', ')}`)
      return
    }

    setIsSubmitting(true)
    try {
      await onScoreSubmit({
        scores,
        hiringScore: hackathon.mode === 'HIRING' ? hiringScore : null,
        feedback,
        isDraft: false
      })
      setIsDraft(false)
      toast.success('Score submitted successfully!')
    } catch (error) {
      toast.error('Failed to submit score')
    } finally {
      setIsSubmitting(false)
    }
  }

  const formatCriteriaName = (criteria: string) => {
    return criteria.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ')
  }

  return (
    <div className="space-y-6">
      {/* Submission Overview */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-xl">{submission.title}</CardTitle>
              <p className="text-muted-foreground mt-1">
                Team: {submission.team.name} • Submitted: {new Date(submission.submittedAt).toLocaleDateString()}
              </p>
            </div>
            {existingScore && (
              <Badge className={isDraft ? "bg-amber-100 text-amber-800" : "bg-green-100 text-green-800"}>
                {isDraft ? "Draft Saved" : "Score Submitted"}
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="overview" className="space-y-4">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="team">Team</TabsTrigger>
              <TabsTrigger value="files">Files</TabsTrigger>
              <TabsTrigger value="links">Links</TabsTrigger>
            </TabsList>
            
            <TabsContent value="overview" className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">Project Description</h4>
                <p className="text-muted-foreground leading-relaxed">{submission.description}</p>
              </div>
              
              {submission.techStack && submission.techStack.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-2">Tech Stack</h4>
                  <div className="flex flex-wrap gap-2">
                    {submission.techStack.map((tech: string, index: number) => (
                      <Badge key={index} variant="secondary">{tech}</Badge>
                    ))}
                  </div>
                </div>
              )}
              
              {submission.challengesFaced && (
                <div>
                  <h4 className="font-semibold mb-2">Challenges Faced</h4>
                  <p className="text-muted-foreground leading-relaxed">{submission.challengesFaced}</p>
                </div>
              )}
              
              {submission.futureScope && (
                <div>
                  <h4 className="font-semibold mb-2">Future Scope</h4>
                  <p className="text-muted-foreground leading-relaxed">{submission.futureScope}</p>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="team" className="space-y-4">
              <div className="space-y-3">
                {submission.team.members.map((member: any) => (
                  <div key={member.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                        <Users className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{member.user?.fullName || member.name}</p>
                        <p className="text-sm text-muted-foreground">{member.user?.email || member.email}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {member.user?.githubUrl && (
                        <Button size="sm" variant="ghost" asChild>
                          <a href={member.user.githubUrl} target="_blank" rel="noopener noreferrer">
                            <Github className="h-4 w-4" />
                          </a>
                        </Button>
                      )}
                      {member.user?.linkedinUrl && (
                        <Button size="sm" variant="ghost" asChild>
                          <a href={member.user.linkedinUrl} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
            
            <TabsContent value="files" className="space-y-4">
              <div className="space-y-3">
                {submission.pitchDeckUrl && (
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-blue-600" />
                      <div>
                        <p className="font-medium">Pitch Deck</p>
                        <p className="text-sm text-muted-foreground">PDF Document</p>
                      </div>
                    </div>
                    <Button size="sm" variant="outline" asChild>
                      <a href={submission.pitchDeckUrl} target="_blank" rel="noopener noreferrer">
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </a>
                    </Button>
                  </div>
                )}
                
                {submission.demoVideoUrl && (
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Video className="h-5 w-5 text-purple-600" />
                      <div>
                        <p className="font-medium">Demo Video</p>
                        <p className="text-sm text-muted-foreground">Video File</p>
                      </div>
                    </div>
                    <Button size="sm" variant="outline" asChild>
                      <a href={submission.demoVideoUrl} target="_blank" rel="noopener noreferrer">
                        <Eye className="h-4 w-4 mr-1" />
                        Watch
                      </a>
                    </Button>
                  </div>
                )}
                
                {submission.projectFilesUrl && (
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Download className="h-5 w-5 text-green-600" />
                      <div>
                        <p className="font-medium">Project Files</p>
                        <p className="text-sm text-muted-foreground">Source Code Archive</p>
                      </div>
                    </div>
                    <Button size="sm" variant="outline" asChild>
                      <a href={submission.projectFilesUrl} download>
                        <Download className="h-4 w-4 mr-1" />
                        Download
                      </a>
                    </Button>
                  </div>
                )}
                
                {!submission.pitchDeckUrl && !submission.demoVideoUrl && !submission.projectFilesUrl && (
                  <div className="text-center py-8 text-muted-foreground">
                    <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No files uploaded</p>
                  </div>
                )}
              </div>
            </TabsContent>
            
            <TabsContent value="links" className="space-y-4">
              <div className="space-y-3">
                {submission.demoUrl && (
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <ExternalLink className="h-5 w-5 text-blue-600" />
                      <div>
                        <p className="font-medium">Live Demo</p>
                        <p className="text-sm text-muted-foreground truncate">{submission.demoUrl}</p>
                      </div>
                    </div>
                    <Button size="sm" variant="outline" asChild>
                      <a href={submission.demoUrl} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-4 w-4 mr-1" />
                        Visit
                      </a>
                    </Button>
                  </div>
                )}
                
                {submission.githubUrl && (
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Github className="h-5 w-5 text-gray-800" />
                      <div>
                        <p className="font-medium">GitHub Repository</p>
                        <p className="text-sm text-muted-foreground truncate">{submission.githubUrl}</p>
                      </div>
                    </div>
                    <Button size="sm" variant="outline" asChild>
                      <a href={submission.githubUrl} target="_blank" rel="noopener noreferrer">
                        <Github className="h-4 w-4 mr-1" />
                        View Code
                      </a>
                    </Button>
                  </div>
                )}
                
                {!submission.demoUrl && !submission.githubUrl && (
                  <div className="text-center py-8 text-muted-foreground">
                    <ExternalLink className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No links provided</p>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Scoring Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="h-5 w-5" />
            Evaluation Criteria
          </CardTitle>
          <div className="flex items-center gap-4">
            <div className="text-sm text-muted-foreground">
              Overall Score: <span className="font-bold text-primary">{calculateWeightedScore()}/10</span>
            </div>
            {isDraft && (
              <Badge variant="outline" className="text-amber-600 border-amber-200">
                Draft Saved
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {hackathon.judgingCriteria && Object.entries(hackathon.judgingCriteria).map(([criteria, weight]) => (
            <div key={criteria} className="space-y-3">
              <div className="flex justify-between items-center">
                <Label className="text-base font-medium">{formatCriteriaName(criteria)}</Label>
                <Badge variant="outline" className="text-xs">
                  {weight as number}% weight
                </Badge>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center gap-4">
                  <Input
                    type="number"
                    min="0"
                    max="10"
                    step="0.1"
                    value={scores[criteria] || 0}
                    onChange={(e) => updateScore(criteria, parseFloat(e.target.value) || 0)}
                    className="w-24"
                  />
                  <span className="text-sm text-muted-foreground">/ 10</span>
                  <div className="flex-1">
                    <Progress 
                      value={((scores[criteria] || 0) / 10) * 100} 
                      className="h-3"
                    />
                  </div>
                  <span className="text-sm font-medium w-12 text-right">
                    {((scores[criteria] || 0) * 10).toFixed(0)}%
                  </span>
                </div>
                
                {/* Score guidelines */}
                <div className="text-xs text-muted-foreground ml-28">
                  <div className="grid grid-cols-5 gap-2">
                    <span>0-2: Poor</span>
                    <span>3-4: Below Average</span>
                    <span>5-6: Average</span>
                    <span>7-8: Good</span>
                    <span>9-10: Excellent</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
          
          {/* Overall Score Display */}
          <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
            <div className="flex justify-between items-center">
              <span className="font-semibold">Weighted Overall Score</span>
              <div className="text-right">
                <div className="text-2xl font-bold text-primary">{calculateWeightedScore()}</div>
                <div className="text-sm text-muted-foreground">out of 10</div>
              </div>
            </div>
            <Progress value={calculateWeightedScore() * 10} className="mt-2 h-2" />
          </div>
        </CardContent>
      </Card>

      {/* Hiring Assessment (for hiring hackathons) */}
      {hackathon.mode === 'HIRING' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Hiring Assessment
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <Label className="text-base font-medium">
                Would you recommend this candidate for hiring? (1-10)
              </Label>
              <div className="flex items-center gap-4">
                <Input
                  type="number"
                  min="1"
                  max="10"
                  value={hiringScore}
                  onChange={(e) => setHiringScore(parseInt(e.target.value) || 0)}
                  className="w-24"
                />
                <span className="text-sm text-muted-foreground">/ 10</span>
                <div className="flex-1">
                  <Progress value={(hiringScore / 10) * 100} className="h-3" />
                </div>
                <span className="text-sm font-medium w-12 text-right">
                  {hiringScore * 10}%
                </span>
              </div>
              <div className="text-xs text-muted-foreground ml-28">
                <div className="grid grid-cols-3 gap-4">
                  <span>1-3: Not recommended</span>
                  <span>4-7: Consider with reservations</span>
                  <span>8-10: Highly recommend</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Feedback Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Feedback & Comments
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <Label htmlFor="feedback">Provide constructive feedback for the team</Label>
            <Textarea
              id="feedback"
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Share your thoughts on the project's strengths, areas for improvement, technical implementation, and overall impression. This feedback will help the team learn and grow."
              rows={6}
              className="resize-none"
            />
            <p className="text-xs text-muted-foreground">
              Your feedback will be shared with the team after the judging period ends.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        {onSaveDraft && (
          <Button 
            variant="outline" 
            onClick={handleSaveDraft}
            className="flex-1 bg-transparent"
          >
            <Save className="mr-2 h-4 w-4" />
            Save Draft
          </Button>
        )}
        
        <Button 
          onClick={handleSubmitScore}
          disabled={isSubmitting || Object.keys(scores).length === 0}
          className="flex-1 bg-gradient-to-r from-amber-500 to-orange-600 hover:opacity-90"
        >
          {isSubmitting ? (
            <>
              <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Submitting...
            </>
          ) : (
            <>
              <Send className="mr-2 h-4 w-4" />
              Submit Final Score
            </>
          )}
        </Button>
      </div>

      {/* Submission Guidelines */}
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          <strong>Judging Guidelines:</strong> Please evaluate each criterion objectively. 
          Consider the project's innovation, technical complexity, user experience, and presentation quality. 
          Your feedback should be constructive and help teams improve their future projects.
        </AlertDescription>
      </Alert>
    </div>
  )
}