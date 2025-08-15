import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserFromRequest } from "@/lib/auth"
import { UserRole } from "@prisma/client"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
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
        select: { 
          organizerId: true,
          startDate: true,
          endDate: true,
          registrationDeadline: true,
        }
      })

      if (!hackathon) {
        return NextResponse.json({ error: "Hackathon not found" }, { status: 404 })
      }

      if (hackathon.organizerId !== user.id && user.role !== UserRole.ADMIN) {
        return NextResponse.json({ error: "Permission denied" }, { status: 403 })
      }

      // Get registration analytics
      const registrationStats = await prisma.registration.groupBy({
        by: ['status'],
        where: { hackathonId },
        _count: { status: true }
      })

      // Get daily registration counts
      const dailyRegistrations = await prisma.$queryRaw`
        SELECT DATE(registered_at) as date, COUNT(*) as count
        FROM registrations 
        WHERE hackathon_id = ${hackathonId}
        GROUP BY DATE(registered_at)
        ORDER BY date
      `

      // Get team size distribution
      const teamSizeDistribution = await prisma.$queryRaw`
        SELECT 
          CASE 
            WHEN member_count = 1 THEN 'Solo'
            WHEN member_count = 2 THEN '2 members'
            WHEN member_count = 3 THEN '3 members'
            WHEN member_count = 4 THEN '4 members'
            ELSE '5+ members'
          END as team_size,
          COUNT(*) as count
        FROM (
          SELECT t.id, COUNT(tm.id) as member_count
          FROM teams t
          LEFT JOIN team_members tm ON t.id = tm.team_id
          WHERE t.hackathon_id = ${hackathonId}
          GROUP BY t.id
        ) team_counts
        GROUP BY team_size
        ORDER BY team_size
      `

      // Get skill distribution
      const skillDistribution = await prisma.$queryRaw`
        SELECT 
          UNNEST(skills) as skill,
          COUNT(*) as count
        FROM users u
        JOIN registrations r ON u.id = r.user_id
        WHERE r.hackathon_id = ${hackathonId}
        AND array_length(skills, 1) > 0
        GROUP BY skill
        ORDER BY count DESC
        LIMIT 10
      `

      // Get university distribution
      const universityDistribution = await prisma.registration.groupBy({
        by: ['userId'],
        where: { hackathonId },
        _count: { userId: true }
      })

      const universities = await prisma.user.groupBy({
        by: ['university'],
        where: {
          id: {
            in: universityDistribution.map(r => r.userId)
          },
          university: {
            not: null
          }
        },
        _count: { university: true },
        orderBy: { _count: { university: 'desc' } },
        take: 10
      })

      // Get experience level distribution
      const experienceDistribution = await prisma.user.groupBy({
        by: ['experienceLevel'],
        where: {
          id: {
            in: universityDistribution.map(r => r.userId)
          },
          experienceLevel: {
            not: null
          }
        },
        _count: { experienceLevel: true }
      })

      return NextResponse.json({
        success: true,
        data: {
          registration_stats: registrationStats,
          daily_registrations: dailyRegistrations,
          team_size_distribution: teamSizeDistribution,
          skill_distribution: skillDistribution,
          university_distribution: universities,
          experience_distribution: experienceDistribution,
        }
      })
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error) {
    console.error("Error fetching analytics:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}