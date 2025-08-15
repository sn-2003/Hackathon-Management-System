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

    if (user.role !== UserRole.PARTICIPANT) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    try {
      const registrations = await prisma.registration.findMany({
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
              registrationDeadline: true,
              organizer: {
                select: {
                  fullName: true,
                },
              },
            },
          },
          team: {
            select: {
              id: true,
              name: true,
              inviteCode: true,
            },
          },
        },
        orderBy: {
          registeredAt: "desc",
        },
      })

      return NextResponse.json({
        success: true,
        data: registrations,
      })
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error) {
    console.error("Error fetching participant registrations:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
