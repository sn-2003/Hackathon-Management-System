import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserFromRequest } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const user = getUserFromRequest(request)
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const { invite_code } = await request.json()

    if (!invite_code) {
      return NextResponse.json({ error: "Invite code is required" }, { status: 400 })
    }

    try {
      // Find team by invite code
      const team = await prisma.team.findUnique({
        where: { inviteCode: invite_code.toUpperCase() },
        include: {
          hackathon: true,
          members: true,
        },
      })

      if (!team) {
        return NextResponse.json({ error: "Invalid invite code" }, { status: 404 })
      }

      // Check if user is registered for this hackathon
      const registration = await prisma.registration.findUnique({
        where: {
          hackathonId_userId: {
            hackathonId: team.hackathonId,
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
            hackathonId: team.hackathonId,
          },
        },
      })

      if (existingTeamMember) {
        return NextResponse.json({ error: "You are already part of a team for this hackathon" }, { status: 400 })
      }

      // Check if team is full
      if (team.members.length >= team.maxMembers) {
        return NextResponse.json({ error: "Team is full" }, { status: 400 })
      }

      // Add user to team
      await prisma.teamMember.create({
        data: {
          teamId: team.id,
          userId: user.id,
          email: user.email,
          name: user.fullName || 'Team Member',
          role: "member",
        },
      })

      // Update registration with team
      await prisma.registration.update({
        where: {
          hackathonId_userId: {
            hackathonId: team.hackathonId,
            userId: user.id,
          },
        },
        data: {
          teamId: team.id,
        },
      })

      return NextResponse.json({
        success: true,
        message: "Successfully joined team",
      })
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error) {
    console.error("Error joining team:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
