import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserFromRequest } from "@/lib/auth"
import { UserRole } from "@prisma/client"

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

      // Fetch teams with detailed information
      const teams = await prisma.team.findMany({
        where: { hackathonId },
        include: {
          leader: {
            select: {
              id: true,
              fullName: true,
              email: true,
              profileImage: true,
              githubUrl: true,
              linkedinUrl: true,
            }
          },
          members: {
            include: {
              user: {
                select: {
                  id: true,
                  fullName: true,
                  email: true,
                  profileImage: true,
                  githubUrl: true,
                  linkedinUrl: true,
                  skills: true,
                  experienceLevel: true,
                }
              }
            }
          },
          submissions: {
            select: {
              id: true,
              title: true,
              isFinal: true,
              submittedAt: true,
            }
          },
          _count: {
            select: {
              members: true,
              submissions: true,
            }
          }
        },
        orderBy: { createdAt: "desc" }
      })

      return NextResponse.json({
        success: true,
        data: teams,
      })
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error) {
    console.error("Error fetching teams:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}