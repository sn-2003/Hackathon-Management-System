import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserFromRequest } from "@/lib/auth"
import { HackathonStatus, UserRole } from "@prisma/client"

// No need to define RouteParams, Next.js will infer it

// Helper function to validate and parse the ID
const parseHackathonId = (id: string): number => {
  const hackathonId = Number.parseInt(id);
  if (isNaN(hackathonId)) {
    throw new Error('Invalid hackathon ID');
  }
  return hackathonId;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const hackathonId = parseHackathonId(id);

    try {
      const hackathon = await prisma.hackathon.findUnique({
        where: { id: hackathonId },
        include: {
          organizer: {
            select: {
              id: true,
              fullName: true,
              profileImage: true,
              bio: true,
            },
          },
          judges: {
            include: {
              user: {
                select: {
                  fullName: true,
                  profileImage: true,
                  bio: true,
                },
              },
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
      })

      if (!hackathon) {
        return NextResponse.json({ error: "Hackathon not found" }, { status: 404 })
      }

      // Don't show draft hackathons to non-organizers
      const user = getUserFromRequest(request)
      if (
        hackathon.status === HackathonStatus.DRAFT &&
        (!user || (user.id !== hackathon.organizerId && user.role !== UserRole.ADMIN))
      ) {
        return NextResponse.json({ error: "Hackathon not found" }, { status: 404 })
      }

      // Update counts and include all necessary fields
      const updatedHackathon = {
        ...hackathon,
        total_participants: hackathon._count.registrations,
        total_teams: hackathon._count.teams,
        total_submissions: hackathon._count.submissions,
        // Explicitly include array fields to ensure they're always arrays
        tracks: hackathon.tracks || [],
        required_skills: hackathon.requiredSkills || [],
        job_roles: hackathon.jobRoles || [],
      }

      return NextResponse.json({
        success: true,
        data: updatedHackathon,
      })
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error: unknown) {
    console.error("Error fetching hackathon:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const hackathonId = parseHackathonId(id);
    const user = getUserFromRequest(request)
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    if (isNaN(hackathonId)) {
      return NextResponse.json({ error: "Invalid hackathon ID" }, { status: 400 })
    }

    const requestData = await request.json()

    // Map snake_case request fields to camelCase for Prisma
    if (requestData.start_date !== undefined) requestData.startDate = requestData.start_date
    if (requestData.end_date !== undefined) requestData.endDate = requestData.end_date
    if (requestData.registration_deadline !== undefined)
      requestData.registrationDeadline = requestData.registration_deadline
    if (requestData.submission_deadline !== undefined) requestData.submissionDeadline = requestData.submission_deadline
    if (requestData.max_team_size !== undefined) requestData.maxTeamSize = requestData.max_team_size
    if (requestData.min_team_size !== undefined) requestData.minTeamSize = requestData.min_team_size
    if (requestData.is_online !== undefined) requestData.isOnline = requestData.is_online
    if (requestData.prize_pool !== undefined) requestData.prizePool = requestData.prize_pool
    if (requestData.company_profile !== undefined) requestData.companyProfile = requestData.company_profile
    if (requestData.judging_criteria !== undefined) requestData.judgingCriteria = requestData.judging_criteria
    if (requestData.required_skills !== undefined) requestData.requiredSkills = requestData.required_skills
    if (requestData.job_roles !== undefined) requestData.jobRoles = requestData.job_roles

    // Clean up the original snake_case fields
    const prismaData = { ...requestData }
    delete prismaData.start_date
    delete prismaData.end_date
    delete prismaData.registration_deadline
    delete prismaData.submission_deadline
    delete prismaData.max_team_size
    delete prismaData.min_team_size
    delete prismaData.is_online
    delete prismaData.prize_pool
    delete prismaData.company_profile
    delete prismaData.judging_criteria
    delete prismaData.required_skills
    delete prismaData.job_roles

    // Validate status if provided
    if (prismaData.status) {
      const validStatuses = [
        "DRAFT",
        "PUBLISHED",
        "REGISTRATION_OPEN",
        "REGISTRATION_CLOSED",
        "IN_PROGRESS",
        "JUDGING",
        "COMPLETED",
      ]
      const status = String(prismaData.status).toUpperCase()

      if (!validStatuses.includes(status)) {
        return NextResponse.json(
          {
            error: "Invalid status",
            validStatuses,
            provided: prismaData.status,
          },
          { status: 400 },
        )
      }

      prismaData.status = status as HackathonStatus
    }

    try {
      // Check if hackathon exists and user has permission
      const existingHackathon = await prisma.hackathon.findUnique({
        where: { id: hackathonId },
      })

      if (!existingHackathon) {
        return NextResponse.json({ error: "Hackathon not found" }, { status: 404 })
      }

      if (existingHackathon.organizerId !== user.id && user.role !== UserRole.ADMIN) {
        return NextResponse.json({ error: "Permission denied" }, { status: 403 })
      }

      // Update the hackathon
      const updatedHackathon = await prisma.hackathon.update({
        where: { id: hackathonId },
        data: prismaData,
        include: {
          organizer: {
            select: {
              fullName: true,
              profileImage: true,
            },
          },
        },
      })

      return NextResponse.json({
        success: true,
        data: updatedHackathon,
      })
    } catch (prismaError: unknown) {
      console.error("Prisma error:", prismaError)
      const errorMessage = prismaError instanceof Error ? prismaError.message : 'Unknown database error';
      return NextResponse.json(
        {
          error: "Database error",
          details: errorMessage,
        },
        { status: 500 },
      )
    }
  } catch (error: unknown) {
    console.error("Error updating hackathon:", error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      {
        error: "Internal server error",
        details: errorMessage,
      },
      { status: 500 },
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const hackathonId = parseHackathonId(id);
    const user = getUserFromRequest(request)
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    if (isNaN(hackathonId)) {
      return NextResponse.json({ error: "Invalid hackathon ID" }, { status: 400 })
    }

    try {
      // Check if hackathon exists and user has permission
      const existingHackathon = await prisma.hackathon.findUnique({
        where: { id: hackathonId },
      })

      if (!existingHackathon) {
        return NextResponse.json({ error: "Hackathon not found" }, { status: 404 })
      }

      if (existingHackathon.organizerId !== user.id && user.role !== UserRole.ADMIN) {
        return NextResponse.json({ error: "Permission denied" }, { status: 403 })
      }

      // Delete hackathon (cascade will handle related records)
      await prisma.hackathon.delete({
        where: { id: hackathonId },
      })

      return NextResponse.json({
        success: true,
        message: "Hackathon deleted successfully",
      })
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error: unknown) {
    console.error("Error deleting hackathon:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
