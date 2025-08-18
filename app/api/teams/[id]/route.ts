import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserFromRequest } from "@/lib/auth"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = getUserFromRequest(request)
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const teamId = Number.parseInt(params.id)
    if (isNaN(teamId)) {
      return NextResponse.json({ error: "Invalid team ID" }, { status: 400 })
    }

    try {
      const team = await prisma.team.findUnique({
        where: { id: teamId },
        include: {
          hackathon: {
            select: {
              id: true,
              title: true,
              status: true,
              startDate: true,
              endDate: true,
            },
          },
          leader: {
            select: {
              id: true,
              fullName: true,
              email: true,
              profileImage: true,
            },
          },
          members: {
            select: {
              id: true,
              userId: true,
              email: true,
              name: true,
              role: true,
              user: {
                select: {
                  id: true,
                  fullName: true,
                  email: true,
                  profileImage: true,
                  githubUrl: true,
                  linkedinUrl: true,
                },
              },
            },
          },
          submissions: {
            select: {
              id: true,
              title: true,
              isFinal: true,
              submittedAt: true,
              updatedAt: true,
            },
          },
        },
      }) as any // Temporary type assertion to bypass type checking

      if (!team) {
        return NextResponse.json({ error: "Team not found" }, { status: 404 })
      }

      // Check if user is a member of this team
      const isMember = team.members.some((member: { userId: number | null }) => member.userId === user.id) || team.leaderId === user.id

      if (!isMember) {
        return NextResponse.json({ error: "Access denied" }, { status: 403 })
      }

      return NextResponse.json({
        success: true,
        data: team,
      })
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error) {
    console.error("Error fetching team:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = getUserFromRequest(request)
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const teamId = Number.parseInt(params.id)
    if (isNaN(teamId)) {
      return NextResponse.json({ error: "Invalid team ID" }, { status: 400 })
    }

    const { name, description } = await request.json()

    try {
      // Check if team exists and user is the leader
      const team = await prisma.team.findUnique({
        where: { id: teamId },
        select: {
          id: true,
          leaderId: true,
          hackathonId: true,
        },
      })

      if (!team) {
        return NextResponse.json({ error: "Team not found" }, { status: 404 })
      }

      if (team.leaderId !== user.id) {
        return NextResponse.json({ error: "Only team leader can update team details" }, { status: 403 })
      }

      // Update team
      const updatedTeam = await prisma.team.update({
        where: { id: teamId },
        data: {
          name,
          description,
        },
        include: {
          leader: {
            select: {
              fullName: true,
              email: true,
            },
          },
          members: {
            include: {
              user: {
                select: {
                  fullName: true,
                  email: true,
                },
              },
            },
          },
        },
      })

      return NextResponse.json({
        success: true,
        data: updatedTeam,
        message: "Team updated successfully",
      })
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error) {
    console.error("Error updating team:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
