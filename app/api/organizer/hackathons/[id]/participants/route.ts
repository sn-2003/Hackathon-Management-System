import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserFromRequest } from "@/lib/auth"
import { UserRole, RegistrationStatus } from "@prisma/client"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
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

      const participants = await prisma.registration.findMany({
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
              portfolioUrl: true,
              resumeUrl: true,
              skills: true,
              location: true,
              phone: true,
              university: true,
              experienceLevel: true,
            }
          },
          team: {
            select: {
              id: true,
              name: true,
            }
          }
        },
        orderBy: { registeredAt: "desc" }
      })

      return NextResponse.json({
        success: true,
        data: participants,
      })
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error) {
    console.error("Error fetching participants:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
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

    const { registration_id, status, rejection_reason } = await request.json()

    if (!registration_id || !status) {
      return NextResponse.json({ error: "Registration ID and status are required" }, { status: 400 })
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

      const updateData: any = {
        status: status as RegistrationStatus,
        approvedBy: user.id,
        approvedAt: new Date(),
      }

      if (status === "REJECTED" && rejection_reason) {
        updateData.rejectionReason = rejection_reason
      }

      const updatedRegistration = await prisma.registration.update({
        where: { id: Number.parseInt(registration_id) },
        data: updateData,
        include: {
          user: {
            select: {
              fullName: true,
              email: true,
            }
          }
        }
      })

      return NextResponse.json({
        success: true,
        data: updatedRegistration,
        message: `Registration ${status.toLowerCase()} successfully`
      })
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error) {
    console.error("Error updating participant status:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}