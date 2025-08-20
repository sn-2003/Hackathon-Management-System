import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserFromRequest } from "@/lib/auth"
import { UserRole } from "@prisma/client"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const user = getUserFromRequest(request)
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    if (user.role !== UserRole.ORGANIZER && user.role !== UserRole.ADMIN) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    const hackathonId = Number.parseInt(id)
    if (isNaN(hackathonId)) {
      return NextResponse.json({ error: "Invalid hackathon ID" }, { status: 400 })
    }

    try {
      const judges = await prisma.judge.findMany({
        where: { hackathonId },
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              email: true,
              profileImage: true,
              bio: true,
              githubUrl: true,
              linkedinUrl: true,
            }
          },
          _count: {
            select: {
              scores: true,
            }
          }
        },
        orderBy: { assignedAt: "desc" }
      })

      return NextResponse.json({
        success: true,
        data: judges,
      })
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error) {
    console.error("Error fetching judges:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const user = getUserFromRequest(request)
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    if (user.role !== UserRole.ORGANIZER && user.role !== UserRole.ADMIN) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    const hackathonId = Number.parseInt(id)
    if (isNaN(hackathonId)) {
      return NextResponse.json({ error: "Invalid hackathon ID" }, { status: 400 })
    }

    const { judge_email, expertise_areas } = await request.json()

    if (!judge_email) {
      return NextResponse.json({ error: "Judge email is required" }, { status: 400 })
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

      // Find judge user
      const judgeUser = await prisma.user.findUnique({
        where: { email: judge_email },
        select: { id: true, role: true }
      })

      if (!judgeUser) {
        return NextResponse.json({ error: "Judge not found with this email" }, { status: 404 })
      }

      if (judgeUser.role !== UserRole.JUDGE) {
        return NextResponse.json({ error: "User is not a judge" }, { status: 400 })
      }

      // Check if judge is already assigned
      const existingAssignment = await prisma.judge.findUnique({
        where: {
          hackathonId_userId: {
            hackathonId,
            userId: judgeUser.id
          }
        }
      })

      if (existingAssignment) {
        return NextResponse.json({ error: "Judge is already assigned to this hackathon" }, { status: 400 })
      }

      const judge = await prisma.judge.create({
        data: {
          hackathonId,
          userId: judgeUser.id,
          expertiseAreas: expertise_areas || [],
        },
        include: {
          user: {
            select: {
              fullName: true,
              email: true,
              bio: true,
            }
          }
        }
      })

      return NextResponse.json({
        success: true,
        data: judge,
        message: "Judge assigned successfully"
      }, { status: 201 })
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error) {
    console.error("Error assigning judge:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}