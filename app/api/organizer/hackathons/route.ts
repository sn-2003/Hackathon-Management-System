import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserFromRequest } from "@/lib/auth"
import { UserRole } from "@prisma/client"

export async function GET(request: NextRequest) {
  try {
    const user = getUserFromRequest(request)
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    if (user.role !== UserRole.ORGANIZER && user.role !== UserRole.ADMIN) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    try {
      const hackathons = await prisma.hackathon.findMany({
        where: {
          organizerId: user.id,
        },
        include: {
          organizer: {
            select: {
              fullName: true,
              profileImage: true,
            },
          },
          _count: {
            select: {
              registrations: true,
              teams: true,
              submissions: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      })

      // Update counts in hackathons
      const hackathonsWithCounts = hackathons.map((hackathon) => ({
        ...hackathon,
        total_participants: hackathon._count.registrations,
        total_teams: hackathon._count.teams,
        total_submissions: hackathon._count.submissions,
      }))

      return NextResponse.json({
        success: true,
        data: hackathonsWithCounts,
      })
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error) {
    console.error("Error fetching organizer hackathons:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
