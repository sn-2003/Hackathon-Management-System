import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserFromRequest } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const user = getUserFromRequest(request)
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const {
      hackathon_id,
      team_id,
      title,
      description,
      demo_url,
      github_url,
      tech_stack,
      challenges_faced,
      future_scope,
      track,
    } = await request.json()

    if (!hackathon_id || !team_id || !title || !description) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    try {
      // Verify user is part of the team
      const teamMember = await prisma.teamMember.findFirst({
        where: {
          teamId: Number.parseInt(team_id),
          userId: user.id,
        },
        include: {
          team: {
            include: {
              hackathon: true,
            },
          },
        },
      })

      if (!teamMember) {
        return NextResponse.json({ error: "You are not a member of this team" }, { status: 403 })
      }

      // Check if hackathon allows submissions
      const now = new Date()
      if (now > teamMember.team.hackathon.submissionDeadline) {
        return NextResponse.json({ error: "Submission deadline has passed" }, { status: 400 })
      }

      // Create or update submission
      const existingSubmission = await prisma.submission.findFirst({
        where: {
          hackathonId: Number.parseInt(hackathon_id),
          teamId: Number.parseInt(team_id),
        },
      })

      let submission
      if (existingSubmission) {
        submission = await prisma.submission.update({
          where: { id: existingSubmission.id },
          data: {
            title,
            description,
            demoUrl: demo_url,
            githubUrl: github_url,
            techStack: Array.isArray(tech_stack) ? tech_stack : tech_stack?.split(",") || [],
            challengesFaced: challenges_faced,
            futureScope: future_scope,
            track,
            isFinal: true,
          },
        })
      } else {
        submission = await prisma.submission.create({
          data: {
            hackathonId: Number.parseInt(hackathon_id),
            teamId: Number.parseInt(team_id),
            title,
            description,
            demoUrl: demo_url,
            githubUrl: github_url,
            techStack: Array.isArray(tech_stack) ? tech_stack : tech_stack?.split(",") || [],
            challengesFaced: challenges_faced,
            futureScope: future_scope,
            track,
            isFinal: true,
          },
        })

        // Update hackathon submission count
        await prisma.hackathon.update({
          where: { id: Number.parseInt(hackathon_id) },
          data: {
            totalSubmissions: {
              increment: 1,
            },
          },
        })
      }

      return NextResponse.json(
        {
          success: true,
          data: submission,
          message: "Submission created successfully",
        },
        { status: 201 },
      )
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error) {
    console.error("Error creating submission:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
