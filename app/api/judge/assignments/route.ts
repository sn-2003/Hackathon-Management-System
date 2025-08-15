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

    if (user.role !== UserRole.JUDGE) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    try {
      const assignments = await prisma.judge.findMany({
        where: {
          userId: user.id,
        },
        include: {
          hackathon: {
            select: {
              id: true,
              title: true,
              description: true,
              mode: true,
              status: true,
              startDate: true,
              endDate: true,
              submissionDeadline: true,
              totalSubmissions: true,
              organizer: {
                select: {
                  fullName: true,
                },
              },
            },
          },
          _count: {
            select: {
              scores: true,
            },
          },
        },
        orderBy: {
          assignedAt: "desc",
        },
      })

      // Transform dates to strings for JSON serialization
      const transformedAssignments = assignments.map((assignment) => ({
        ...assignment,
        assigned_at: assignment.assignedAt.toISOString(),
        expertise_areas: assignment.expertiseAreas,
        hackathon: assignment.hackathon
          ? {
              ...assignment.hackathon,
              start_date: assignment.hackathon.startDate.toISOString(),
              end_date: assignment.hackathon.endDate.toISOString(),
              submission_deadline: assignment.hackathon.submissionDeadline.toISOString(),
            }
          : null,
        scores_given: assignment._count.scores,
      }))

      return NextResponse.json({
        success: true,
        data: transformedAssignments,
      })
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error) {
    console.error("Error fetching judge assignments:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
