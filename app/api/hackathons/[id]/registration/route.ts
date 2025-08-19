import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserFromRequest } from "@/lib/auth"

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    // Ensure params is resolved
    const resolvedParams = await Promise.resolve(params);
    
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required" }, 
        { status: 401 }
      );
    }

    const hackathonId = Number.parseInt(resolvedParams.id);
    if (isNaN(hackathonId)) {
      return NextResponse.json(
        { error: "Invalid hackathon ID" }, 
        { status: 400 }
      );
    }

    const { motivation, opted_for_hiring, experience_description } = await request.json()

    try {
      // First check if the hackathon exists and is published
      const hackathon = await prisma.hackathon.findUnique({
        where: { id: hackathonId },
        select: {
          id: true,
          status: true,
          registrationDeadline: true,
          maxTeamSize: true,
          minTeamSize: true,
        },
      })

      if (!hackathon) {
        return NextResponse.json(
          {
            success: false,
            error: "Hackathon not found",
            code: "NOT_FOUND",
          },
          { status: 404 },
        )
      }

      // Check if hackathon is published and accepting registrations
      if (hackathon.status !== "PUBLISHED") {
        return NextResponse.json(
          {
            success: false,
            error: "This hackathon is not currently accepting registrations",
            code: "REGISTRATION_CLOSED",
          },
          { status: 400 },
        )
      }

      // Check if registration deadline has passed
      if (hackathon.registrationDeadline && new Date() > new Date(hackathon.registrationDeadline)) {
        return NextResponse.json(
          {
            success: false,
            error: "The registration deadline for this hackathon has passed",
            code: "REGISTRATION_DEADLINE_PASSED",
          },
          { status: 400 },
        )
      }

      // Check if user is already registered
      const existingRegistration = await prisma.registration.findFirst({
        where: {
          hackathonId,
          userId: user.id,
        },
      })

      if (existingRegistration) {
        return NextResponse.json(
          {
            success: false,
            error: "You are already registered for this hackathon",
            registration: existingRegistration,
            code: "ALREADY_REGISTERED",
          },
          { status: 400 },
        )
      }

      // Create registration
      const registration = await prisma.registration.create({
        data: {
          hackathonId,
          userId: user.id,
          status: "PENDING",
          registeredAt: new Date(),
        },
      })

      // Update hackathon participant count
      await prisma.hackathon.update({
        where: { id: hackathonId },
        data: {
          totalParticipants: {
            increment: 1,
          },
        },
      })

      return NextResponse.json(
        {
          success: true,
          data: registration,
          message: "Registration successful",
        },
        { status: 201 },
      )
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error) {
    console.error("Error registering for hackathon:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    // Ensure params is resolved
    const resolvedParams = await Promise.resolve(params);
    
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required" }, 
        { status: 401 }
      );
    }

    const hackathonId = Number.parseInt(resolvedParams.id);
    if (isNaN(hackathonId)) {
      return NextResponse.json(
        { error: "Invalid hackathon ID" }, 
        { status: 400 }
      );
    }

    try {
      // First check if the hackathon exists and is published
      const hackathon = await prisma.hackathon.findUnique({
        where: { id: hackathonId },
        select: {
          id: true,
          status: true,
          registrationDeadline: true,
          maxTeamSize: true,
          minTeamSize: true,
        },
      })

      if (!hackathon) {
        return NextResponse.json(
          {
            success: false,
            error: "Hackathon not found",
            code: "NOT_FOUND",
          },
          { status: 404 },
        )
      }

      const registration = await prisma.registration.findFirst({
        where: {
          hackathonId,
          userId: user.id,
        },
        include: {
          hackathon: {
            select: {
              title: true,
              status: true,
              startDate: true,
              endDate: true,
            },
          },
        },
      })

      if (!registration) {
        return NextResponse.json(
          {
            success: false,
            error: "Registration not found",
          },
          { status: 404 },
        )
      }

      return NextResponse.json({
        success: true,
        data: registration,
      })
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error) {
    console.error("Error fetching registration:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
