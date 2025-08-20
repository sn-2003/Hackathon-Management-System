import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserFromRequest } from "@/lib/auth"
import { UserRole } from "@prisma/client"

export async function GET(
  request: NextRequest, 
  { params }: { params: { id: string } }
) {
  // In Next.js 13+, params are already resolved when the route is called
  // No need to await them, they are available synchronously
  try {
    const user = getUserFromRequest(request)
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    if (user.role !== UserRole.ORGANIZER && user.role !== UserRole.ADMIN) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    const hackathonId = Number.parseInt(params.id)
    if (isNaN(hackathonId)) {
      return NextResponse.json({ error: "Invalid hackathon ID" }, { status: 400 })
    }

    try {
      // Verify organizer owns this hackathon
      const hackathon = await prisma.hackathon.findUnique({
        where: { id: hackathonId },
        select: { organizerId: true }
      })

      if (!hackathon) {
        return NextResponse.json({ error: "Hackathon not found" }, { status: 404 })
      }

      if (hackathon.organizerId !== user.id && user.role !== UserRole.ADMIN) {
        return NextResponse.json({ error: "Permission denied" }, { status: 403 })
      }

      // Get live statistics (simulated for now)
      const now = new Date()
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())

      // Get recent registrations (last 24 hours)
      const recentRegistrations = await prisma.registration.count({
        where: {
          hackathonId,
          registeredAt: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
          }
        }
      })

      // Get recent submissions (last 24 hours)
      const recentSubmissions = await prisma.submission.count({
        where: {
          hackathonId,
          submittedAt: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
          }
        }
      })

      // Get total teams
      const totalTeams = await prisma.team.count({
        where: { hackathonId }
      })

      // Simulate live stats (in a real app, you'd track these via WebSocket connections)
      const liveStats = {
        activeParticipants: Math.floor(Math.random() * 50) + 20, // Simulated online users
        onlineTeams: Math.floor(totalTeams * 0.6), // Assume 60% of teams are active
        recentSubmissions,
        chatMessages: Math.floor(Math.random() * 200) + 50 // Simulated chat activity
      }

      // Get recent activity
      const recentActivity = [
        {
          type: 'registration',
          title: 'New Registration',
          description: 'Alice Johnson joined the hackathon',
          timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString()
        },
        {
          type: 'team_formed',
          title: 'Team Formed',
          description: 'Team "AI Innovators" was created',
          timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString()
        },
        {
          type: 'submission',
          title: 'Project Submitted',
          description: 'Team "Code Warriors" submitted their project',
          timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString()
        },
        {
          type: 'message',
          title: 'High Chat Activity',
          description: 'Multiple teams are actively collaborating',
          timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString()
        }
      ]

      return NextResponse.json({
        success: true,
        data: {
          stats: liveStats,
          activity: recentActivity,
          lastUpdated: new Date().toISOString()
        }
      })
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error) {
    console.error("Error fetching live stats:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}