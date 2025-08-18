import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserFromRequest } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const user = getUserFromRequest(request)
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const { hackathon_id, name, description, track } = await request.json()

    if (!hackathon_id || !name) {
      return NextResponse.json({ error: "Hackathon ID and team name are required" }, { status: 400 })
    }

    try {
      // Check if hackathon exists and is accepting registrations
      const hackathon = await prisma.hackathon.findUnique({
        where: { id: Number.parseInt(hackathon_id) },
      })

      if (!hackathon) {
        return NextResponse.json({ error: "Hackathon not found" }, { status: 404 })
      }

      // Check if user is registered for this hackathon
      const registration = await prisma.registration.findUnique({
        where: {
          hackathonId_userId: {
            hackathonId: Number.parseInt(hackathon_id),
            userId: user.id,
          },
        },
      })

      if (!registration || registration.status !== "APPROVED") {
        return NextResponse.json({ error: "You must be registered and approved for this hackathon" }, { status: 400 })
      }

      // Check if user is already in a team for this hackathon
      const existingTeamMember = await prisma.teamMember.findFirst({
        where: {
          userId: user.id,
          team: {
            hackathonId: Number.parseInt(hackathon_id),
          },
        },
      })

      if (existingTeamMember) {
        return NextResponse.json({ error: "You are already part of a team for this hackathon" }, { status: 400 })
      }

      // Generate unique invite code
      const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase()

      // Create team
      const team = await prisma.team.create({
        data: {
          hackathonId: Number.parseInt(hackathon_id),
          name,
          description,
          leaderId: user.id,
          inviteCode,
          maxMembers: hackathon.maxTeamSize,
          track,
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

      // Add leader as team member
      await prisma.teamMember.create({
        data: {
          teamId: team.id,
          userId: user.id,
          email: user.email,
          name: user.fullName || 'Team Leader',
          role: "leader",
        },
      })

      // Update registration with team
      await prisma.registration.update({
        where: {
          hackathonId_userId: {
            hackathonId: Number.parseInt(hackathon_id),
            userId: user.id,
          },
        },
        data: {
          teamId: team.id,
        },
      })

      return NextResponse.json(
        {
          success: true,
          data: team,
          message: "Team created successfully",
        },
        { status: 201 },
      )
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error) {
    console.error("Error creating team:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
