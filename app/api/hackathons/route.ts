import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserFromRequest } from "@/lib/auth"
import { HackathonMode, HackathonStatus, UserRole } from "@prisma/client"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = searchParams.get("page") || "1"
    const limit = searchParams.get("limit") || "10"
    const status = searchParams.get("status")
    const mode = searchParams.get("mode")
    const search = searchParams.get("search")
    const location = searchParams.get("location")
    const online = searchParams.get("online")
    const featured = searchParams.get("featured")

    const pageNum = Number.parseInt(page)
    const limitNum = Number.parseInt(limit)
    const offset = (pageNum - 1) * limitNum

    // Build where conditions
    const where: any = {
      status: { not: HackathonStatus.DRAFT },
    }

    if (status && status !== "all") {
      where.status = status.toUpperCase() as HackathonStatus
    }

    if (mode && mode !== "all") {
      where.mode = mode.toUpperCase() as HackathonMode
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ]
    }

    if (online === "true") {
      where.isOnline = true
    } else if (online === "false") {
      where.isOnline = false
    }

    if (featured === "true") {
      where.totalParticipants = { gt: 10 }
    }

    if (location && location !== "all" && location !== "online") {
      where.location = { contains: location, mode: "insensitive" }
    }

    try {
      // Get hackathons with organizer information
      const hackathons = await prisma.hackathon.findMany({
        where,
        include: {
          organizer: {
            select: {
              fullName: true,
              profileImage: true,
            },
          },
        },
        orderBy: [
          {
            status: "asc",
          },
          {
            startDate: "desc",
          },
        ],
        take: limitNum,
        skip: offset,
      })

      // Get total count
      const total = await prisma.hackathon.count({ where })

      return NextResponse.json({
        success: true,
        data: hackathons,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      })
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error) {
    console.error("Error fetching hackathons:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = getUserFromRequest(request)
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    if (user.role !== UserRole.ORGANIZER && user.role !== UserRole.ADMIN) {
      return NextResponse.json({ error: "Only organizers can create hackathons" }, { status: 403 })
    }

    const {
      title,
      description,
      theme,
      mode,
      start_date,
      end_date,
      registration_deadline,
      submission_deadline,
      max_team_size,
      min_team_size,
      is_online,
      location,
      prize_pool,
      rules,
      judging_criteria,
      tracks,
      required_skills,
      company_profile,
      job_roles,
    } = await request.json()

    // Validate required fields
    if (!title || !description || !mode || !start_date || !end_date || !registration_deadline || !submission_deadline) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Validate mode
    if (!Object.values(HackathonMode).includes(mode.toUpperCase() as HackathonMode)) {
      return NextResponse.json({ error: "Invalid hackathon mode" }, { status: 400 })
    }

    // Validate dates
    const now = new Date()
    const startDate = new Date(start_date)
    const endDate = new Date(end_date)
    const regDeadline = new Date(registration_deadline)
    const subDeadline = new Date(submission_deadline)

    if (startDate <= now) {
      return NextResponse.json({ error: "Start date must be in the future" }, { status: 400 })
    }

    if (endDate <= startDate) {
      return NextResponse.json({ error: "End date must be after start date" }, { status: 400 })
    }

    if (regDeadline >= startDate) {
      return NextResponse.json({ error: "Registration deadline must be before start date" }, { status: 400 })
    }

    if (subDeadline > endDate) {
      return NextResponse.json({ error: "Submission deadline must be before or on end date" }, { status: 400 })
    }

    try {
      const hackathon = await prisma.hackathon.create({
        data: {
          organizerId: user.id,
          title,
          description,
          theme,
          mode: mode.toUpperCase() as HackathonMode,
          startDate: new Date(start_date),
          endDate: new Date(end_date),
          registrationDeadline: new Date(registration_deadline),
          submissionDeadline: new Date(submission_deadline),
          maxTeamSize: max_team_size || 4,
          minTeamSize: min_team_size || 1,
          isOnline: is_online !== undefined ? is_online : true,
          location,
          prizePool: prize_pool,
          rules,
          judgingCriteria: judging_criteria,
          tracks: tracks || [],
          requiredSkills: required_skills || [],
          companyProfile: company_profile,
          jobRoles: job_roles || [],
        },
        include: {
          organizer: {
            select: {
              fullName: true,
              profileImage: true,
            },
          },
        },
      })

      return NextResponse.json(
        {
          success: true,
          data: hackathon,
          message: "Hackathon created successfully",
        },
        { status: 201 },
      )
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error) {
    console.error("Error creating hackathon:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
