"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { useAuth } from "@/components/auth/AuthProvider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import {
  AlertCircle,
  Briefcase,
  Calendar,
  CheckCircle,
  ExternalLink,
  Globe,
  Info,
  MapPin,
  Shield,
  Target,
  Trophy,
  Upload,
  Users,
  XCircle,
  Zap,
  Star,
  Building,
  Award,
  ArrowLeft,
  Share2,
  Bookmark,
  Clock,
  DollarSign,
} from "lucide-react"
import type { Hackathon, Registration } from "@/lib/types"
import { toast } from "sonner"
import { RegistrationForm } from "@/components/registration/RegistrationForm"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

export default function HackathonDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const router = useRouter()
  const [hackathon, setHackathon] = useState<Hackathon | null>(null)
  const [registration, setRegistration] = useState<Registration | null>(null)
  const [loading, setLoading] = useState(true)
  const [showRegistrationForm, setShowRegistrationForm] = useState(false)
  const [isRegistering, setIsRegistering] = useState(false)

  useEffect(() => {
    const fetchHackathon = async () => {
      try {
        const response = await fetch(`/api/hackathons/${id}`)
        const data = await response.json()

        if (data.success && data.data) {
          const hackathon = data.data
          setHackathon({
            ...hackathon,
            // Use the camelCase properties directly from the API response
            startDate: hackathon.startDate,
            endDate: hackathon.endDate,
            registrationDeadline: hackathon.registrationDeadline,
            submissionDeadline: hackathon.submissionDeadline,
            maxTeamSize: hackathon.maxTeamSize,
            minTeamSize: hackathon.minTeamSize,
            isOnline: hackathon.isOnline,
            prizePool: hackathon.prizePool,
            companyProfile: hackathon.companyProfile,
            judgingCriteria: hackathon.judgingCriteria,
            requiredSkills: hackathon.requiredSkills || [],
            jobRoles: hackathon.jobRoles || [],
            totalParticipants: hackathon.totalParticipants || 0,
            totalSubmissions: hackathon.totalSubmissions || 0
          })
        } else {
          console.error("Error fetching hackathon:", data.error)
          toast.error(data.error || "Failed to load hackathon")
        }
      } catch (error) {
        console.error("Error fetching hackathon:", error)
        toast.error("Failed to load hackathon")
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      fetchHackathon()
      if (user) {
        const fetchRegistration = async () => {
          try {
            const token = localStorage.getItem("token")
            const response = await fetch(`/api/hackathons/${id}/registration`, {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            })
            const data = await response.json()
            if (data.success && data.data) {
              setRegistration(data.data)
            }
          } catch (error) {
            console.error("Error fetching registration:", error)
          }
        }
        fetchRegistration()
      }
    }
  }, [id, user])

  const handleRegisterClick = () => {
    if (!user) {
      router.push(`/auth/login?redirect=/hackathons/${id}`)
      return
    }
    setShowRegistrationForm(true)
  }

  const handleRegistrationSuccess = (registrationData: any) => {
    setRegistration(registrationData)
    setShowRegistrationForm(false)
    toast.success("Registration successful!")
  }

  const formatDate = (dateString: string | Date) => {
    if (!dateString) return "Date not set"

    const date = dateString instanceof Date ? dateString : new Date(dateString)

    if (isNaN(date.getTime())) {
      console.error("Invalid date:", dateString)
      return "Invalid date"
    }

    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "UTC",
    })
  }

  const formatDateShort = (dateString: string | Date) => {
    if (!dateString) return "Date not set"

    const date = dateString instanceof Date ? dateString : new Date(dateString)

    if (isNaN(date.getTime())) {
      console.error("Invalid date:", dateString)
      return "Invalid date"
    }

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  const getStatusColor = (status: string, startDate?: string | Date, endDate?: string | Date) => {
    const now = new Date();
    
    // If start date is in the future, show as 'Upcoming' with green color
    if (startDate && new Date(startDate) > now) {
      return 'bg-green-50 text-green-700 border-green-200';
    }
    
    // If current date is between start and end date, show as 'Live' with purple color
    if (startDate && endDate && new Date(startDate) <= now && new Date(endDate) >= now) {
      return 'bg-purple-50 text-purple-700 border-purple-200';
    }
    
    // For other cases, use the original status-based colors
    const normalizedStatus = status?.toLowerCase()
    switch (normalizedStatus) {
      case "published":
      case "registration_open":
        return "bg-blue-50 text-blue-700 border-blue-200"
      case "ongoing":
      case "in_progress":
        return "bg-purple-50 text-purple-700 border-purple-200"
      case "judging":
        return "bg-amber-50 text-amber-700 border-amber-200"
      case "completed":
      case "cancelled":
        return "bg-slate-50 text-slate-700 border-slate-200"
      default:
        return "bg-slate-50 text-slate-700 border-slate-200"
    }
  }

  const getRegistrationStatus = () => {
    if (!registration) return null

    return (
      <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200">
        <CheckCircle className="h-3 w-3 mr-1" />
        Registered
      </Badge>
    )
  }

  const canRegister = () => {
    if (!hackathon || !user) return false
    if (registration) return false

    const normalizedStatus = hackathon.status?.toLowerCase()
    const isRegisterableStatus = ["published", "registration_open"].includes(normalizedStatus)

    if (!isRegisterableStatus) return false

    const deadline = hackathon.registrationDeadline
    if (!deadline) return true

    const now = new Date()
    const deadlineDate = new Date(deadline)

    return now < deadlineDate
  }

  const canSubmit = () => {
    if (!hackathon || !user || !registration) return false

    const normalizedStatus = hackathon.status?.toLowerCase()
    const isOngoing = ["ongoing", "in_progress"].includes(normalizedStatus)

    if (!isOngoing) return false

    const deadline = hackathon.submissionDeadline
    if (!deadline) return true

    const now = new Date()
    const deadlineDate = new Date(deadline)

    return now < deadlineDate
  }

  const getTimeRemaining = () => {
    if (!hackathon) return null

    const now = new Date()
    const registrationDeadline = new Date(hackathon.registrationDeadline)
    const startDate = new Date(hackathon.startDate)
    const endDate = new Date(hackathon.endDate)

    if (now < registrationDeadline) {
      const diff = registrationDeadline.getTime() - now.getTime()
      const days = Math.floor(diff / (1000 * 60 * 60 * 24))
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      return { type: "registration", days, hours, label: "Registration closes in" }
    } else if (now < startDate) {
      const diff = startDate.getTime() - now.getTime()
      const days = Math.floor(diff / (1000 * 60 * 60 * 24))
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      return { type: "start", days, hours, label: "Event starts in" }
    } else if (now < endDate) {
      const diff = endDate.getTime() - now.getTime()
      const days = Math.floor(diff / (1000 * 60 * 60 * 24))
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      return { type: "end", days, hours, label: "Event ends in" }
    }

    return null
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-muted rounded w-1/4"></div>
            <div className="h-12 bg-muted rounded w-3/4"></div>
            <div className="h-6 bg-muted rounded w-1/2"></div>
            <div className="space-y-6">
              <div className="h-64 bg-muted rounded"></div>
              <div className="h-32 bg-muted rounded"></div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!hackathon) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Zap className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-2xl font-playfair font-bold text-foreground mb-4">Hackathon Not Found</h1>
          <p className="text-muted-foreground mb-8">
            The hackathon you're looking for doesn't exist or has been removed.
          </p>
          <Button asChild>
            <Link href="/hackathons">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Browse Hackathons
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  const timeRemaining = getTimeRemaining()

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
          <Link href="/hackathons" className="hover:text-foreground transition-colors">
            Hackathons
          </Link>
          <span>/</span>
          <span className="text-foreground truncate">{hackathon.title}</span>
        </nav>

        {/* Header Section */}
        <div className="space-y-6 mb-8">
          {/* Status and Type Badges */}
          <div className="flex flex-wrap items-center gap-3">
            <Badge
              variant={hackathon.mode === "HIRING" ? "default" : "secondary"}
              className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium"
            >
              {hackathon.mode === "HIRING" ? <Briefcase className="h-4 w-4" /> : <Trophy className="h-4 w-4" />}
              {hackathon.mode === "HIRING" ? "Hiring Hackathon" : "Innovation Hackathon"}
            </Badge>
            <Badge className={cn("px-3 py-1.5 border text-sm font-medium", getStatusColor(hackathon.status, hackathon.startDate, hackathon.endDate))}>
              {hackathon.startDate && hackathon.endDate ? (
                new Date() < new Date(hackathon.startDate) ? 'Upcoming' : 
                new Date() <= new Date(hackathon.endDate) ? 'Live' : 
                'Ended'
              ) : hackathon.status}
            </Badge>
            {registration && getRegistrationStatus()}
          </div>

          {/* Title and Description */}
          <div className="space-y-4">
            <h1 className="font-playfair font-bold text-2xl sm:text-3xl lg:text-4xl text-foreground leading-tight">
              {hackathon.title}
            </h1>
            <p className="text-base text-muted-foreground leading-relaxed max-w-4xl">
              {hackathon.description}
            </p>
          </div>

          {/* Time Remaining Alert */}
          {timeRemaining && (
            <Alert className="border-primary/20 bg-primary/5">
              <Clock className="h-4 w-4" />
              <AlertDescription className="text-sm">
                <span className="font-bold text-primary">
                  {timeRemaining.days > 0 && `${timeRemaining.days} days `}
                  {timeRemaining.hours > 0 && `${timeRemaining.hours} hours `}
                </span>
                {timeRemaining.label}
              </AlertDescription>
            </Alert>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3">
            {canRegister() && (
              <Button
                onClick={handleRegisterClick}
                size="lg"
                className="bg-gradient-primary hover:opacity-90 font-medium"
              >
                <Zap className="mr-2 h-4 w-4" />
                Register Now
              </Button>
            )}

            {canSubmit() && (
              <Button asChild size="lg" variant="outline" className="font-medium">
                <Link href={`/hackathons/${id}/submit`}>
                  <Upload className="mr-2 h-4 w-4" />
                  Submit Project
                </Link>
              </Button>
            )}

            <Button variant="outline" size="lg" className="font-medium">
              <Share2 className="mr-2 h-4 w-4" />
              Share
            </Button>

            <Button variant="outline" size="lg" className="font-medium">
              <Bookmark className="mr-2 h-4 w-4" />
              Save
            </Button>
          </div>
        </div>

        <Separator className="my-8" />

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar - Right Side on Desktop, Top on Mobile */}
          <div className="lg:col-span-1 lg:order-2 order-1 space-y-6">
            {/* Key Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Event Overview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Time Remaining */}
                {timeRemaining && (
                  <div className="text-center p-4 bg-primary/5 rounded-lg border border-primary/20">
                    <div className="text-2xl font-bold text-primary mb-1">
                      {timeRemaining.days > 0 && `${timeRemaining.days}d `}
                      {timeRemaining.hours > 0 && `${timeRemaining.hours}h`}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {timeRemaining.label}
                    </div>
                  </div>
                )}

                {/* Prize Pool */}
                {hackathon.prizePool && (
                  <div className="text-center">
                    <div className="text-3xl font-bold text-emerald-600 mb-1">
                      ${hackathon.prizePool.toLocaleString()}
                    </div>
                    <div className="text-sm text-muted-foreground">Total Prize Pool</div>
                  </div>
                )}

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="text-center p-3 bg-card rounded-lg border">
                    <div className="text-lg font-bold text-foreground">{hackathon.totalParticipants}</div>
                    <div className="text-xs text-muted-foreground">Participants</div>
                  </div>
                  <div className="text-center p-3 bg-card rounded-lg border">
                    <div className="text-lg font-bold text-foreground">
                      {Math.ceil((new Date(hackathon.endDate).getTime() - new Date(hackathon.startDate).getTime()) / (1000 * 60 * 60 * 24))}
                    </div>
                    <div className="text-xs text-muted-foreground">Days</div>
                  </div>
                  <div className="text-center p-3 bg-card rounded-lg border col-span-2">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      {hackathon.isOnline ? <Globe className="h-4 w-4" /> : <MapPin className="h-4 w-4" />}
                      <span className="font-bold text-foreground">
                        {hackathon.isOnline ? "Online" : "In-Person"}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground truncate">
                      {hackathon.isOnline ? "Join from anywhere" : hackathon.location}
                    </div>
                  </div>
                </div>

                {/* Team Size */}
                <div className="text-center p-3 bg-muted/50 rounded-lg">
                  <div className="font-semibold mb-1">Team Size</div>
                  <div className="text-sm text-muted-foreground">
                    {hackathon.minTeamSize} - {hackathon.maxTeamSize} members
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Registration CTA */}
            {canRegister() && (
              <Card className="border-2 border-primary/20 bg-primary/5">
                <CardHeader>
                  <CardTitle>Ready to Join?</CardTitle>
                  <CardDescription>Register now and be part of this amazing hackathon!</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    onClick={handleRegisterClick}
                    className="w-full bg-gradient-primary hover:opacity-90 font-medium"
                  >
                    <Zap className="mr-2 h-4 w-4" />
                    Register Now
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Organizer Info */}
            <Card>
              <CardHeader>
                <CardTitle>Organizer</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-primary rounded-full flex items-center justify-center flex-shrink-0">
                    <Building className="h-5 w-5 text-white" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold truncate">{hackathon.organizer?.fullName || 'Event Organizer'}</div>
                    <div className="text-sm text-muted-foreground">Organizer</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content - Left Side on Desktop, Bottom on Mobile */}
          <div className="lg:col-span-3 lg:order-1 order-2 space-y-10">
            {/* About Section */}
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                <Info className="h-5 w-5" />
                About This Hackathon
              </h2>
              
              <Card>
                <CardContent className="pt-6">
                  <p className="text-muted-foreground leading-relaxed">{hackathon.description}</p>
                </CardContent>
              </Card>

              {/* Event Format */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Event Format
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Calendar className="h-5 w-5 text-primary" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold mb-1">Duration</div>
                          <div className="text-sm text-muted-foreground">
                            {formatDateShort(hackathon.startDate)} - {formatDateShort(hackathon.endDate)}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                          {hackathon.isOnline ? (
                            <Globe className="h-5 w-5 text-primary" />
                          ) : (
                            <MapPin className="h-5 w-5 text-primary" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold mb-1">Location</div>
                          <div className="text-sm text-muted-foreground">
                            {hackathon.isOnline ? "Online Event" : hackathon.location}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Users className="h-5 w-5 text-primary" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold mb-1">Team Size</div>
                          <div className="text-sm text-muted-foreground">
                            {hackathon.minTeamSize} - {hackathon.maxTeamSize} members
                          </div>
                        </div>
                      </div>
                      {hackathon.theme && (
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                            <Target className="h-5 w-5 text-primary" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-semibold mb-1">Theme</div>
                            <div className="text-sm text-muted-foreground">{hackathon.theme}</div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Required Skills */}
              {hackathon.requiredSkills && hackathon.requiredSkills.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Star className="h-5 w-5" />
                      Required Skills
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {hackathon.requiredSkills.map((skill, index) => (
                        <Badge key={index} variant="outline" className="px-3 py-1 text-xs">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Timeline Section */}
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Event Timeline
              </h2>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                      <div className="w-3 h-3 bg-primary rounded-full flex-shrink-0 mt-1"></div>
                      <div className="flex-1">
                        <div className="font-semibold">Registration Deadline</div>
                        <div className="text-sm text-muted-foreground">
                          {formatDate(hackathon.registrationDeadline)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                      <div className="w-3 h-3 bg-blue-500 rounded-full flex-shrink-0 mt-1"></div>
                      <div className="flex-1">
                        <div className="font-semibold">Event Start</div>
                        <div className="text-sm text-muted-foreground">
                          {formatDate(hackathon.startDate)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                      <div className="w-3 h-3 bg-amber-500 rounded-full flex-shrink-0 mt-1"></div>
                      <div className="flex-1">
                        <div className="font-semibold">Event End</div>
                        <div className="text-sm text-muted-foreground">
                          {formatDate(hackathon.endDate)}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Rules & Details Section */}
            {(hackathon.rules || hackathon.judgingCriteria) && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Rules & Details
                </h2>

                {hackathon.rules && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Shield className="h-5 w-5" />
                        Rules & Guidelines
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="prose max-w-none">
                        <p className="whitespace-pre-wrap text-muted-foreground leading-relaxed">{hackathon.rules}</p>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {hackathon.judgingCriteria && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Award className="h-5 w-5" />
                        Judging Criteria
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {Object.entries(hackathon.judgingCriteria as Record<string, number>).map(
                          ([criteria, weight]) => (
                            <div key={criteria} className="space-y-2">
                              <div className="flex justify-between items-center">
                                <span className="font-semibold capitalize">{criteria.replace("_", " ")}</span>
                                <Badge variant="outline" className="px-2 py-1 text-xs">
                                  {weight}%
                                </Badge>
                              </div>
                              <Progress value={weight} className="h-2" />
                            </div>
                          ),
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}

            {/* Tracks/Jobs Section */}
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                {hackathon.mode === "HIRING" ? (
                  <>
                    <Briefcase className="h-5 w-5" />
                    Available Positions
                  </>
                ) : (
                  <>
                    <Award className="h-5 w-5" />
                    Competition Tracks
                  </>
                )}
              </h2>

              {hackathon.mode === "HIRING" ? (
                <div className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Building className="h-5 w-5" />
                        About the Company
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {hackathon.companyProfile ? (
                        <p className="text-muted-foreground leading-relaxed">{hackathon.companyProfile}</p>
                      ) : (
                        <p className="text-muted-foreground">No company profile available.</p>
                      )}
                    </CardContent>
                  </Card>

                  {hackathon.jobRoles && hackathon.jobRoles.length > 0 && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Briefcase className="h-5 w-5" />
                          Available Positions
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid sm:grid-cols-2 gap-3">
                          {hackathon.jobRoles.map((role, index) => (
                            <div
                              key={index}
                              className="flex items-center gap-3 p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                            >
                              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                                <Briefcase className="h-5 w-5 text-primary" />
                              </div>
                              <span className="font-semibold">{role}</span>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  <Alert>
                    <Briefcase className="h-4 w-4" />
                    <AlertDescription>
                      This is a hiring hackathon. Top performers may be offered positions at the organizing company.
                      Make sure to opt-in for recruitment during registration and keep your profile updated.
                    </AlertDescription>
                  </Alert>
                </div>
              ) : (
                <div>
                  {hackathon.tracks && hackathon.tracks.length > 0 ? (
                    <div className="grid sm:grid-cols-2 gap-4">
                      {hackathon.tracks.map((track, index) => (
                        <Card key={index} className="hover:shadow-md transition-shadow">
                          <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                              <Award className="h-5 w-5 text-primary" />
                              {track}
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <p className="text-sm text-muted-foreground">
                              Compete in the {track} category and showcase your expertise.
                            </p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <Card>
                      <CardContent className="text-center py-12">
                        <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-foreground mb-2">Open Innovation</h3>
                        <p className="text-muted-foreground">No specific tracks defined - build anything you want!</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Registration Modal */}
      <Dialog open={showRegistrationForm} onOpenChange={setShowRegistrationForm}>
        <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-playfair">Register for {hackathon?.title}</DialogTitle>
          </DialogHeader>
          {hackathon && (
            <RegistrationForm
              hackathonId={hackathon.id}
              maxTeamSize={hackathon.maxTeamSize}
              minTeamSize={hackathon.minTeamSize}
              onSuccess={handleRegistrationSuccess}
              onCancel={() => setShowRegistrationForm(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
