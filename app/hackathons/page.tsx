"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Award,
  Briefcase,
  Building,
  Calendar,
  DollarSign,
  Globe,
  MapPin,
  Search,
  Star,
  Target,
  Trophy,
  Users,
  Zap,
  ArrowRight,
} from "lucide-react"
import type { Hackathon, HackathonMode } from "@/lib/types"
import { cn } from "@/lib/utils"

export default function HackathonsPage() {
  const [hackathons, setHackathons] = useState<Hackathon[]>([])
  const [selectedHackathon, setSelectedHackathon] = useState<Hackathon | null>(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [filters, setFilters] = useState({
    status: "all",
    mode: "all",
    location: "all",
    online: "all",
  })
  const [sortBy, setSortBy] = useState("newest")
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0,
  })

  useEffect(() => {
    fetchHackathons()
  }, [filters, pagination.page, search])

  const fetchHackathons = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        search,
        sort: sortBy,
        ...filters,
      })

      const response = await fetch(`/api/hackathons?${params}`)
      const data = await response.json()

      if (data.success) {
        setHackathons(data.data)
        setPagination((prev) => ({ ...prev, ...data.pagination }))
        // Auto-select first hackathon if none selected
        if (data.data.length > 0 && !selectedHackathon) {
          setSelectedHackathon(data.data[0])
        }
      }
    } catch (error) {
      console.error("Error fetching hackathons:", error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string | Date) => {
    if (!dateString) return 'TBD';
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  const getStatusColor = (status: string, startDate?: Date, endDate?: Date) => {
    const now = new Date();
    
    // If start date is in the future, show as 'Upcoming' with green color
    if (startDate && new Date(startDate) > now) {
      return 'bg-green-50 text-green-700 border-green-200';
    }
    
    // If current date is between start and end date, show as 'Live' with purple color
    if (startDate && endDate && new Date(startDate) <= now && new Date(endDate) >= now) {
      return 'bg-purple-50 text-purple-700 border-purple-200';
    }

    switch (status?.toLowerCase()) {
      case 'published':
        return 'bg-blue-50 text-blue-700 border-blue-200'
      case 'ongoing':
        return 'bg-purple-50 text-purple-700 border-purple-200' // Live status
      case 'judging':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200'
      case 'completed':
        return 'bg-gray-50 text-gray-500 border-gray-200'
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200'
    }
  }

  const getModeIcon = (mode: HackathonMode) => {
    return mode === 'HIRING' ? <Briefcase className="h-4 w-4" /> : <Trophy className="h-4 w-4" />
  }

  const HackathonListItem = ({ hackathon, isSelected }: { hackathon: Hackathon; isSelected: boolean }) => (
    <div
      className={cn(
        "p-4 border-b border-border cursor-pointer transition-all duration-200 hover:bg-accent/50",
        isSelected && "bg-blue-200 border-r-4 border-r-blue-600 font-medium",
      )}
      onClick={() => setSelectedHackathon(hackathon)}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex gap-2">
          <Badge
            variant={hackathon.mode === 'HIRING' ? "default" : "secondary"}
            className="flex items-center gap-1 text-xs"
          >
            {getModeIcon(hackathon.mode)}
            {hackathon.mode === 'HIRING' ? "Hiring" : "Innovation"}
          </Badge>
          <Badge className={cn("text-xs border", getStatusColor(hackathon.status, hackathon.startDate, hackathon.endDate))}>
            {hackathon.startDate && hackathon.endDate ? (
              new Date() < new Date(hackathon.startDate) ? 'Upcoming' : 
              new Date() <= new Date(hackathon.endDate) ? 'Live' : 
              'Ended'
            ) : hackathon.status}
          </Badge>
        </div>
        {hackathon.prizePool && (
          <div className="flex items-center gap-1 bg-gradient-to-r from-emerald-50 to-emerald-100 px-2 py-1 rounded-md border border-emerald-200">
            <DollarSign className="h-3.5 w-3.5 text-emerald-700" />
            <span className="font-bold text-emerald-800">{hackathon.prizePool.toLocaleString()}</span>
          </div>
        )}
      </div>

      <h3 className="font-bold text-base mb-2 line-clamp-2 text-foreground">{hackathon.title}</h3>

      <p className="text-sm font-medium text-foreground/90 mb-3 line-clamp-2">{hackathon.description}</p>

      <div className="space-y-1 text-sm font-medium text-foreground/95">
        <div className="flex items-center gap-2">
          <Building className="h-3 w-3" />
          <span>By {hackathon.organizer?.fullName}</span>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="h-3 w-3" />
          <span>
            {formatDate(hackathon.startDate)} - {formatDate(hackathon.endDate)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {hackathon.isOnline ? <Globe className="h-3 w-3" /> : <MapPin className="h-3 w-3" />}
          <span>{hackathon.isOnline ? "Online" : hackathon.location}</span>
        </div>
        <div className="flex items-center gap-2">
          <Users className="h-3 w-3" />
          <span>{hackathon.totalParticipants} participants</span>
        </div>
      </div>

      {hackathon.tracks && hackathon.tracks.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1">
          {hackathon.tracks.slice(0, 2).map((track, index) => (
            <Badge key={index} variant="outline" className="text-xs px-2 py-0">
              {track}
            </Badge>
          ))}
          {hackathon.tracks.length > 2 && (
            <Badge variant="outline" className="text-xs px-2 py-0">
              +{hackathon.tracks.length - 2}
            </Badge>
          )}
        </div>
      )}
    </div>
  )

  const HackathonDetails = ({ hackathon }: { hackathon: Hackathon }) => (
    <div className="p-6 h-full overflow-y-auto">
      <div className="max-w-2xl">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-4">
            <Badge
              variant={hackathon.mode === 'HIRING' ? "default" : "secondary"}
              className="flex items-center gap-2 px-3 py-1"
            >
              {getModeIcon(hackathon.mode)}
              {hackathon.mode === 'HIRING' ? "Hiring Hackathon" : "Innovation Hackathon"}
            </Badge>
            <Badge className={cn("px-3 py-1 border", getStatusColor(hackathon.status, hackathon.startDate, hackathon.endDate))}>
              {hackathon.startDate && hackathon.endDate ? (
                new Date() < new Date(hackathon.startDate) ? 'Upcoming' : 
                new Date() <= new Date(hackathon.endDate) ? 'Live' : 
                'Ended'
              ) : hackathon.status}
            </Badge>
          </div>

          <h1 className="font-semibold text-2xl mb-3 text-foreground leading-tight">{hackathon.title}</h1>

          <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{hackathon.description}</p>

          <div className="flex items-center gap-4 text-xs text-muted-foreground mb-6">
            <div className="flex items-center gap-2">
              <Building className="h-4 w-4" />
              <span>Organized by {hackathon.organizer?.fullName}</span>
            </div>
            <Separator orientation="vertical" className="h-4" />
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span>{hackathon.totalParticipants} participants</span>
            </div>
          </div>

          <Button asChild className="bg-black hover:bg-black/80 font-medium">
            <Link href={`/hackathons/${hackathon.id}`}>
              View details
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card className="text-center p-3">
            <div className="text-lg font-semibold text-primary mb-1">{hackathon.totalParticipants}</div>
            <div className="text-xs text-muted-foreground">Participants</div>
          </Card>
          <Card className="text-center p-3">
            <div className="text-lg font-semibold text-primary mb-1">{hackathon.totalTeams || 0}</div>
            <div className="text-xs text-muted-foreground">Teams</div>
          </Card>
          {hackathon.prizePool && (
            <Card className="text-center p-3">
              <div className="text-lg font-semibold text-emerald-600 mb-1">${hackathon.prizePool?.toLocaleString()}</div>
              <div className="text-xs text-muted-foreground">Prize Pool</div>
            </Card>
          )}
          <Card className="text-center p-3">
            <div className="text-lg font-semibold text-primary mb-1">{hackathon.tracks?.length || 0}</div>
            <div className="text-xs text-muted-foreground">Tracks</div>
          </Card>
        </div>

        {/* Event Details */}
        <Card className="mb-6">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Calendar className="h-4 w-4" />
              Event Timeline
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <div>
                    <div className="font-medium text-sm">Registration Deadline</div>
                    <div className="text-xs text-muted-foreground">{formatDate(hackathon.registrationDeadline)}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <div>
                    <div className="font-medium text-sm">Event Start</div>
                    <div className="text-xs text-muted-foreground">{formatDate(hackathon.startDate)}</div>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                  <div>
                    <div className="font-medium text-sm">Event End</div>
                    <div className="text-xs text-muted-foreground">{formatDate(hackathon.endDate)}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                  <div>
                    <div className="font-medium text-sm">Format</div>
                    <div className="text-xs text-muted-foreground">
                      {hackathon.isOnline ? "Online Event" : hackathon.location}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Team Requirements */}
        <Card className="mb-6">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="h-4 w-4" />
              Team Requirements
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <div className="font-medium mb-1 text-sm">Team Size</div>
                <div className="text-muted-foreground text-xs">
                  {hackathon.minTeamSize} - {hackathon.maxTeamSize} members
                </div>
              </div>
              {hackathon.theme && (
                <div>
                  <div className="font-medium mb-1 text-sm">Theme</div>
                  <div className="text-muted-foreground text-xs">{hackathon.theme}</div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Tracks */}
        {hackathon.tracks && hackathon.tracks.length > 0 && (
          <Card className="mb-6">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Target className="h-4 w-4" />
                Available Tracks
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="grid md:grid-cols-2 gap-2">
                {hackathon.tracks.map((track, index) => (
                  <div key={index} className="flex items-center gap-2 p-2 border rounded-md">
                    <Award className="h-3 w-3 text-primary" />
                    <span className="font-medium text-sm">{track}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Required Skills */}
        {hackathon.requiredSkills && hackathon.requiredSkills.length > 0 && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Star className="h-4 w-4" />
                Required Skills
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex flex-wrap gap-2">
                {hackathon.requiredSkills?.map((skill: string, index: number) => (
                  <Badge key={index} variant="outline" className="px-2 py-1 text-xs">
                    {skill}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4">
          {/* Search and Filters */}
          <div className="flex flex-col gap-4">
            {/* Mobile: Search and scrollable filters */}
            <div className="md:hidden space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search hackathons..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 bg-background touch-target"
                />
              </div>
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                <div className="flex-shrink-0 min-w-[140px]">
                  <Select
                    value={filters.status}
                    onValueChange={(value) => setFilters((prev) => ({ ...prev, status: value }))}
                  >
                    <SelectTrigger className="touch-target w-full">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="published">Published</SelectItem>
                      <SelectItem value="ongoing">Ongoing</SelectItem>
                      <SelectItem value="judging">Judging</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex-shrink-0 min-w-[120px]">
                  <Select value={filters.mode} onValueChange={(value) => setFilters((prev) => ({ ...prev, mode: value }))}>
                    <SelectTrigger className="touch-target w-full">
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="normal">Innovation</SelectItem>
                      <SelectItem value="hiring">Hiring</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex-shrink-0 min-w-[120px]">
                  <Select
                    value={filters.online}
                    onValueChange={(value) => setFilters((prev) => ({ ...prev, online: value }))}
                  >
                    <SelectTrigger className="touch-target w-full">
                      <SelectValue placeholder="Format" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Formats</SelectItem>
                      <SelectItem value="true">Online</SelectItem>
                      <SelectItem value="false">In-person</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex-shrink-0 min-w-[160px]">
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="touch-target w-full">
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="newest">Newest First</SelectItem>
                      <SelectItem value="oldest">Oldest First</SelectItem>
                      <SelectItem value="prize_high">Prize: High to Low</SelectItem>
                      <SelectItem value="prize_low">Prize: Low to High</SelectItem>
                      <SelectItem value="participants_high">Most Participants</SelectItem>
                      <SelectItem value="participants_low">Fewest Participants</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Desktop: Single line layout */}
            <div className="hidden md:flex items-center gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search hackathons..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 bg-background touch-target"
                />
              </div>

              <Select
                value={filters.status}
                onValueChange={(value) => setFilters((prev) => ({ ...prev, status: value }))}
              >
                <SelectTrigger className="touch-target w-[140px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="ongoing">Ongoing</SelectItem>
                  <SelectItem value="judging">Judging</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>

              <Select 
                value={filters.mode} 
                onValueChange={(value) => setFilters((prev) => ({ ...prev, mode: value }))}
              >
                <SelectTrigger className="touch-target w-[120px]">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="normal">Innovation</SelectItem>
                  <SelectItem value="hiring">Hiring</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={filters.online}
                onValueChange={(value) => setFilters((prev) => ({ ...prev, online: value }))}
              >
                <SelectTrigger className="touch-target w-[120px]">
                  <SelectValue placeholder="Format" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Formats</SelectItem>
                  <SelectItem value="true">Online</SelectItem>
                  <SelectItem value="false">In-person</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="touch-target w-[160px]">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="oldest">Oldest First</SelectItem>
                  <SelectItem value="prize_high">Prize: High to Low</SelectItem>
                  <SelectItem value="prize_low">Prize: Low to High</SelectItem>
                  <SelectItem value="participants_high">Most Participants</SelectItem>
                  <SelectItem value="participants_low">Fewest Participants</SelectItem>
                </SelectContent>
              </Select>
            </div>

            
          </div>
        </div>
      </div>

      {/* Mobile Card Layout / Desktop Sidebar Layout */}
      <div className="md:flex md:h-[calc(100vh-180px)]">
        {/* Mobile: Full Width Cards / Desktop: Left Sidebar - Hackathon List */}
        <div className="md:w-80 md:border-r md:border-border md:bg-card/30 pt-2">
          <ScrollArea className="md:h-full">
            {loading ? (
              <div className="p-4 space-y-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="animate-pulse p-4 border-b md:border-b last:border-b-0 md:last:border-b">
                    <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-muted rounded w-1/2 mb-3"></div>
                    <div className="h-16 bg-muted rounded mb-3"></div>
                    <div className="space-y-2">
                      <div className="h-3 bg-muted rounded"></div>
                      <div className="h-3 bg-muted rounded w-2/3"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : hackathons.length === 0 ? (
              <div className="text-center py-12 px-4">
                <Trophy className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
                <h3 className="text-base font-medium text-foreground mb-2 mobile-text-base">No hackathons found</h3>
                <p className="text-muted-foreground mobile-text-base">Try adjusting your search criteria</p>
              </div>
            ) : (
              <div className="md:block">
                {/* Mobile: Card Layout */}
                <div className="md:hidden p-4 space-y-4">
                  {hackathons.map((hackathon) => (
                    <Card key={hackathon.id} className="p-4 touch-target">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex gap-2 flex-wrap">
                          <Badge
                            variant={hackathon.mode === 'HIRING' ? "default" : "secondary"}
                            className="flex items-center gap-1 text-xs"
                          >
                            {getModeIcon(hackathon.mode)}
                            {hackathon.mode === 'HIRING' ? "Hiring" : "Innovation"}
                          </Badge>
                          <Badge className={cn("text-xs border", getStatusColor(hackathon.status, hackathon.startDate, hackathon.endDate))}>
                            {hackathon.startDate && hackathon.endDate ? (
                              new Date() < new Date(hackathon.startDate) ? 'Upcoming' : 
                              new Date() <= new Date(hackathon.endDate) ? 'Live' : 
                              'Ended'
                            ) : hackathon.status}
                          </Badge>
                        </div>
                        {hackathon.prizePool && (
                          <div className="flex items-center text-emerald-600 text-xs font-medium">
                            <DollarSign className="h-3 w-3" />
                            {hackathon.prizePool.toLocaleString()}
                          </div>
                        )}
                      </div>

                      <h3 className="font-semibold text-base mb-2 text-foreground mobile-text-base">{hackathon.title}</h3>

                      <p className="text-sm text-muted-foreground mb-3 line-clamp-2 mobile-text-base">{hackathon.description}</p>

                      <div className="space-y-2 text-sm text-muted-foreground mb-4">
                        <div className="flex items-center gap-2">
                          <Building className="h-4 w-4" />
                          <span>By {hackathon.organizer?.fullName}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          <span>
                            {formatDate(hackathon.startDate)} - {formatDate(hackathon.endDate)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          {hackathon.isOnline ? <Globe className="h-4 w-4" /> : <MapPin className="h-4 w-4" />}
                          <span>{hackathon.isOnline ? "Online" : hackathon.location}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4" />
                          <span>{hackathon.totalParticipants} participants</span>
                        </div>
                      </div>

                      <Button asChild className="w-full bg-blue-600 hover:bg-blue-700 touch-target">
                        <Link href={`/hackathons/${hackathon.id}`}>
                          View details
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    </Card>
                  ))}
                </div>

                {/* Desktop: List Layout */}
                <div className="hidden md:block">
                  {hackathons.map((hackathon) => (
                    <HackathonListItem
                      key={hackathon.id}
                      hackathon={hackathon}
                      isSelected={selectedHackathon?.id === hackathon.id}
                    />
                  ))}
                </div>
              </div>
            )}
          </ScrollArea>
        </div>

        {/* Desktop Only: Right Content - Hackathon Details */}
        <div className="hidden md:block flex-1 bg-background">
          {selectedHackathon ? (
            <HackathonDetails hackathon={selectedHackathon} />
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <Zap className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                <h3 className="text-base font-medium text-foreground mb-2">Select a Hackathon</h3>
                <p className="text-muted-foreground">Choose a hackathon from the list to view details</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
