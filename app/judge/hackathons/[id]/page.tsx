"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { useAuth } from "@/components/auth/AuthProvider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import {
  Star,
  FileText,
  Github,
  ExternalLink,
  Users,
  Calendar,
  Award,
  CheckCircle,
  Clock,
  Target,
  Gavel,
  TrendingUp,
  Briefcase,
  Trophy,
} from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

export default function JudgeHackathonPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const [hackathon, setHackathon] = useState<any>(null)
  const [submissions, setSubmissions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedSubmission, setSelectedSubmission] = useState<any>(null)
  const [showScoring, setShowScoring] = useState(false)
  const [scores, setScores] = useState<any>({})
  const [hiringScore, setHiringScore] = useState(0)
  const [feedback, setFeedback] = useState("")

  useEffect(() => {
    if (id) {
      fetchData()
    }
  }, [id])

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("token")

      // Fetch hackathon details
      const hackathonResponse = await fetch(`/api/hackathons/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const hackathonData = await hackathonResponse.json()
      if (hackathonData.success) {
        setHackathon(hackathonData.data)

        // Initialize scores based on judging criteria
        if (hackathonData.data.judgingCriteria) {
          const initialScores: any = {}
          Object.keys(hackathonData.data.judgingCriteria).forEach((criteria) => {
            initialScores[criteria] = 0
          })
          setScores(initialScores)
        }
      }

      // Fetch submissions
      const submissionsResponse = await fetch(`/api/judge/hackathons/${id}/submissions`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const submissionsData = await submissionsResponse.json()
      if (submissionsData.success) {
        setSubmissions(submissionsData.data)
      }
    } catch (error) {
      console.error("Error fetching data:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleScoreSubmission = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/judge/score", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          submission_id: selectedSubmission.id,
          scores,
          hiring_score: hackathon.mode === "HIRING" ? hiringScore : null,
          feedback,
        }),
      })

      const data = await response.json()
      if (data.success) {
        toast.success("Score submitted successfully!")
        setShowScoring(false)
        fetchData() // Refresh to show updated scores
      } else {
        toast.error(data.error || "Failed to submit score")
      }
    } catch (error) {
      toast.error("Failed to submit score")
    }
  }

  const openScoringDialog = (submission: any) => {
    setSelectedSubmission(submission)

    // Pre-fill scores if already scored
    if (submission.scores && submission.scores.length > 0) {
      const existingScore = submission.scores[0]
      setScores(existingScore.scores)
      setHiringScore(existingScore.hiringScore || 0)
      setFeedback(existingScore.feedback || "")
    } else {
      // Reset scores
      const initialScores: any = {}
      if (hackathon.judgingCriteria) {
        Object.keys(hackathon.judgingCriteria).forEach((criteria) => {
          initialScores[criteria] = 0
        })
      }
      setScores(initialScores)
      setHiringScore(0)
      setFeedback("")
    }

    setShowScoring(true)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const isScored = (submission: any) => {
    return submission.scores && submission.scores.length > 0
  }

  const getOverallProgress = () => {
    if (submissions.length === 0) return 0
    return Math.round((submissions.filter((s) => isScored(s)).length / submissions.length) * 100)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="animate-pulse space-y-8">
            <div className="space-y-2">
              <div className="h-8 bg-muted rounded w-3/4"></div>
              <div className="h-4 bg-muted rounded w-1/2"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-card p-6 rounded-xl border">
                  <div className="h-4 bg-muted rounded w-1/2 mb-2"></div>
                  <div className="h-8 bg-muted rounded w-1/3"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!hackathon) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-6xl mx-auto px-6 py-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Gavel className="h-8 w-8 text-red-600" />
          </div>
          <h1 className="font-playfair text-2xl font-bold text-foreground mb-4">Hackathon Not Found</h1>
          <p className="text-muted-foreground">You don't have access to judge this hackathon.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-br from-amber-500/10 via-background to-orange-500/10 border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-12">
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center">
                  <Gavel className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="font-playfair font-bold text-3xl text-foreground mb-2">{hackathon.title}</h1>
                  <div className="flex items-center gap-4">
                    <Badge variant={hackathon.mode === "HIRING" ? "default" : "secondary"} className="px-3 py-1">
                      {hackathon.mode === "HIRING" ? (
                        <Briefcase className="h-3 w-3 mr-1" />
                      ) : (
                        <Trophy className="h-3 w-3 mr-1" />
                      )}
                      {hackathon.mode === "HIRING" ? "Hiring" : "Innovation"} Hackathon
                    </Badge>
                    <Badge className="bg-amber-100 text-amber-800 border-amber-200 px-3 py-1">
                      <Star className="h-3 w-3 mr-1" />
                      Judge Panel
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm text-muted-foreground mb-1">Overall Progress</div>
              <div className="text-2xl font-bold text-foreground">{getOverallProgress()}%</div>
              <Progress value={getOverallProgress()} className="w-32 h-2 mt-2" />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <Card className="border-2 hover:shadow-lg transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Total Submissions</p>
                  <p className="text-3xl font-bold text-foreground">{submissions.length}</p>
                  <p className="text-xs text-muted-foreground mt-1">Projects to evaluate</p>
                </div>
                <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center">
                  <FileText className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 hover:shadow-lg transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Scored</p>
                  <p className="text-3xl font-bold text-foreground">{submissions.filter((s) => isScored(s)).length}</p>
                  <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" />
                    Completed
                  </p>
                </div>
                <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center">
                  <CheckCircle className="h-6 w-6 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 hover:shadow-lg transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Pending</p>
                  <p className="text-3xl font-bold text-foreground">{submissions.filter((s) => !isScored(s)).length}</p>
                  <p className="text-xs text-muted-foreground mt-1">Awaiting review</p>
                </div>
                <div className="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center">
                  <Clock className="h-6 w-6 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 hover:shadow-lg transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Progress</p>
                  <p className="text-3xl font-bold text-foreground">{getOverallProgress()}%</p>
                  <p className="text-xs text-muted-foreground mt-1">Evaluation complete</p>
                </div>
                <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center">
                  <Target className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Submissions */}
        <Tabs defaultValue="all" className="space-y-8">
          <TabsList className="grid w-full grid-cols-3 h-12">
            <TabsTrigger value="all" className="font-medium">
              All Submissions ({submissions.length})
            </TabsTrigger>
            <TabsTrigger value="pending" className="font-medium">
              Pending ({submissions.filter((s) => !isScored(s)).length})
            </TabsTrigger>
            <TabsTrigger value="scored" className="font-medium">
              Scored ({submissions.filter((s) => isScored(s)).length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-8">
            {submissions.length === 0 ? (
              <Card className="border-2 border-dashed border-border">
                <CardContent className="text-center py-16">
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <FileText className="h-8 w-8 text-slate-600" />
                  </div>
                  <h3 className="font-playfair font-semibold text-2xl text-foreground mb-3">No Submissions Yet</h3>
                  <p className="text-muted-foreground mb-8 max-w-md mx-auto">
                    Submissions will appear here once teams start submitting their projects for evaluation.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {submissions.map((submission) => (
                  <Card key={submission.id} className="hover:shadow-lg transition-all duration-200 border-2">
                    <CardHeader className="pb-4">
                      <div className="flex justify-between items-start mb-3">
                        <CardTitle className="text-lg line-clamp-2 font-playfair">{submission.title}</CardTitle>
                        {isScored(submission) ? (
                          <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 px-2 py-1">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Scored
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="px-2 py-1">
                            <Clock className="h-3 w-3 mr-1" />
                            Pending
                          </Badge>
                        )}
                      </div>
                      <CardDescription className="flex items-center gap-2">
                        <Users className="h-3 w-3" />
                        Team: {submission.team.name}
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-4">
                      <p className="text-muted-foreground line-clamp-3 text-sm">{submission.description}</p>

                      {/* Team Members */}
                      <div className="space-y-2">
                        <div className="text-sm font-medium text-foreground">Team Members</div>
                        <div className="flex flex-wrap gap-1">
                          {submission.team.members.slice(0, 3).map((member: any, index: number) => (
                            <Badge key={member.id} variant="outline" className="text-xs">
                              {member.user.fullName}
                            </Badge>
                          ))}
                          {submission.team.members.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{submission.team.members.length - 3}
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Tech Stack */}
                      {submission.techStack && submission.techStack.length > 0 && (
                        <div className="space-y-2">
                          <div className="text-sm font-medium text-foreground">Tech Stack</div>
                          <div className="flex flex-wrap gap-1">
                            {submission.techStack.slice(0, 3).map((tech: string, index: number) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {tech}
                              </Badge>
                            ))}
                            {submission.techStack.length > 3 && (
                              <Badge variant="secondary" className="text-xs">
                                +{submission.techStack.length - 3}
                              </Badge>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Submission Date */}
                      <div className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        Submitted: {formatDate(submission.submittedAt)}
                      </div>

                      {/* Action Links */}
                      <div className="flex gap-2">
                        {submission.demoUrl && (
                          <Button variant="outline" size="sm" asChild className="flex-1 bg-transparent">
                            <a href={submission.demoUrl} target="_blank" rel="noopener noreferrer">
                              <ExternalLink className="mr-1 h-3 w-3" />
                              Demo
                            </a>
                          </Button>
                        )}
                        {submission.githubUrl && (
                          <Button variant="outline" size="sm" asChild className="flex-1 bg-transparent">
                            <a href={submission.githubUrl} target="_blank" rel="noopener noreferrer">
                              <Github className="mr-1 h-3 w-3" />
                              Code
                            </a>
                          </Button>
                        )}
                      </div>

                      {/* Score Button */}
                      <Button
                        onClick={() => openScoringDialog(submission)}
                        className={cn(
                          "w-full font-medium",
                          isScored(submission)
                            ? "bg-transparent border-2 border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                            : "bg-gradient-to-r from-amber-500 to-orange-600 hover:opacity-90 text-white",
                        )}
                        variant={isScored(submission) ? "outline" : "default"}
                      >
                        <Star className="mr-2 h-4 w-4" />
                        {isScored(submission) ? "Update Score" : "Score Submission"}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="pending" className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {submissions
                .filter((s) => !isScored(s))
                .map((submission) => (
                  <Card key={submission.id} className="hover:shadow-lg transition-all duration-200 border-2">
                    <CardHeader>
                      <CardTitle className="text-lg line-clamp-2 font-playfair">{submission.title}</CardTitle>
                      <CardDescription>Team: {submission.team.name}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground mb-4 line-clamp-3 text-sm">{submission.description}</p>
                      <Button
                        onClick={() => openScoringDialog(submission)}
                        className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:opacity-90"
                      >
                        <Star className="mr-2 h-4 w-4" />
                        Score Submission
                      </Button>
                    </CardContent>
                  </Card>
                ))}
            </div>
          </TabsContent>

          <TabsContent value="scored" className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {submissions
                .filter((s) => isScored(s))
                .map((submission) => (
                  <Card key={submission.id} className="hover:shadow-lg transition-all duration-200 border-2">
                    <CardHeader>
                      <div className="flex justify-between items-start mb-2">
                        <CardTitle className="text-lg line-clamp-2 font-playfair">{submission.title}</CardTitle>
                        <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Scored
                        </Badge>
                      </div>
                      <CardDescription>Team: {submission.team.name}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground mb-4 line-clamp-3 text-sm">{submission.description}</p>
                      <Button
                        onClick={() => openScoringDialog(submission)}
                        variant="outline"
                        className="w-full bg-transparent border-2 border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                      >
                        <Star className="mr-2 h-4 w-4" />
                        Update Score
                      </Button>
                    </CardContent>
                  </Card>
                ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* Scoring Dialog */}
        <Dialog open={showScoring} onOpenChange={setShowScoring}>
          <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-playfair text-2xl">Score Submission</DialogTitle>
              <DialogDescription className="text-base">
                {selectedSubmission?.title} by {selectedSubmission?.team.name}
              </DialogDescription>
            </DialogHeader>

            {selectedSubmission && (
              <div className="space-y-8">
                {/* Project Details */}
                <Card className="border-2">
                  <CardHeader>
                    <CardTitle className="text-lg">Project Overview</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2">Description</h4>
                      <p className="text-muted-foreground text-sm leading-relaxed">{selectedSubmission.description}</p>
                    </div>

                    <div className="flex gap-3">
                      {selectedSubmission.demoUrl && (
                        <Button variant="outline" size="sm" asChild className="bg-transparent">
                          <a href={selectedSubmission.demoUrl} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="mr-2 h-4 w-4" />
                            View Demo
                          </a>
                        </Button>
                      )}
                      {selectedSubmission.githubUrl && (
                        <Button variant="outline" size="sm" asChild className="bg-transparent">
                          <a href={selectedSubmission.githubUrl} target="_blank" rel="noopener noreferrer">
                            <Github className="mr-2 h-4 w-4" />
                            View Code
                          </a>
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Scoring Criteria */}
                <Card className="border-2">
                  <CardHeader>
                    <CardTitle className="text-lg">Scoring Criteria</CardTitle>
                    <CardDescription>Rate each criterion from 0 to 10</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {hackathon.judgingCriteria &&
                      (Object.entries(hackathon.judgingCriteria) as [string, number][]).map(([criteria, weight]) => (
                        <div key={criteria} className="space-y-3">
                          <div className="flex justify-between items-center">
                            <Label className="capitalize text-base font-medium">{criteria.replace("_", " ")}</Label>
                            <Badge variant="outline" className="text-xs">
                              {weight.toString()}% weight
                            </Badge>
                          </div>
                          <div className="flex items-center space-x-4">
                            <Input
                              type="number"
                              min="0"
                              max="10"
                              step="0.1"
                              value={scores[criteria] || 0}
                              onChange={(e) =>
                                setScores((prev: Record<string, number>) => ({ ...prev, [criteria]: Number.parseFloat(e.target.value) || 0 }))
                              }
                              className="w-24"
                            />
                            <span className="text-sm text-muted-foreground">/ 10</span>
                            <div className="flex-1 bg-muted rounded-full h-3">
                              <div
                                className="bg-gradient-to-r from-amber-500 to-orange-600 h-3 rounded-full transition-all duration-300"
                                style={{ width: `${((scores[criteria] || 0) / 10) * 100}%` }}
                              ></div>
                            </div>
                            <span className="text-sm font-medium text-foreground w-12">
                              {((scores[criteria] || 0) * 10).toFixed(0)}%
                            </span>
                          </div>
                        </div>
                      ))}
                  </CardContent>
                </Card>

                {/* Hiring Score for Hiring Hackathons */}
                {hackathon.mode === "HIRING" && (
                  <Card className="border-2">
                    <CardHeader>
                      <CardTitle className="text-lg">Hiring Assessment</CardTitle>
                      <CardDescription>Rate the candidate's suitability for hiring</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <Label className="text-base font-medium">Hiring Suitability (1-10)</Label>
                        <div className="flex items-center space-x-4">
                          <Input
                            type="number"
                            min="1"
                            max="10"
                            value={hiringScore}
                            onChange={(e) => setHiringScore(Number.parseInt(e.target.value) || 0)}
                            className="w-24"
                          />
                          <span className="text-sm text-muted-foreground">/ 10</span>
                          <div className="flex-1 bg-muted rounded-full h-3">
                            <div
                              className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full transition-all duration-300"
                              style={{ width: `${(hiringScore / 10) * 100}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-medium text-foreground w-12">{hiringScore * 10}%</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Feedback */}
                <Card className="border-2">
                  <CardHeader>
                    <CardTitle className="text-lg">Feedback</CardTitle>
                    <CardDescription>Provide constructive feedback for the team (optional)</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Textarea
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      placeholder="Share your thoughts on the project's strengths, areas for improvement, and overall impression..."
                      rows={6}
                      className="resize-none"
                    />
                  </CardContent>
                </Card>

                {/* Submit Button */}
                <Button
                  onClick={handleScoreSubmission}
                  className="w-full h-12 text-base font-medium bg-gradient-to-r from-amber-500 to-orange-600 hover:opacity-90"
                >
                  <Award className="mr-2 h-5 w-5" />
                  Submit Score
                </Button>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
