import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserFromRequest } from "@/lib/auth"
import { RegistrationStatus, HackathonStatus } from "@prisma/client"

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    // Ensure params is resolved
    const resolvedParams = await Promise.resolve(params);
    
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const hackathonId = Number.parseInt(resolvedParams.id);
    if (isNaN(hackathonId)) {
      return NextResponse.json({ error: "Invalid hackathon ID" }, { status: 400 });
    }

    const {
      registrationType = "INDIVIDUAL",
      teamName,
      teamMembers = [],
      motivation,
      skills = [],
      portfolioUrl,
      githubUrl,
      linkedinUrl,
      resumeUrl,
      tshirtSize,
      dietaryRestrictions,
      accommodationRequired,
      travelReimbursement,
      previousHackathons = 0,
      optedForHiring = false,
      experienceDescription = "",
      additionalInfo = "",
    } = await request.json()

    // Validate registration type
    if (!["INDIVIDUAL", "TEAM"].includes(registrationType)) {
      return NextResponse.json({ error: "Invalid registration type" }, { status: 400 })
    }

    // For team registration, validate team name and members
    if (registrationType === "TEAM") {
      if (!teamName || teamName.trim().length < 3) {
        return NextResponse.json(
          { error: "Team name is required and must be at least 3 characters long" },
          { status: 400 },
        )
      }

      if (!Array.isArray(teamMembers) || teamMembers.length === 0) {
        return NextResponse.json({ error: "At least one team member is required" }, { status: 400 })
      }
    }

    try {
      // Check if hackathon exists and is open for registration
      const hackathon = await prisma.hackathon.findUnique({
        where: { id: hackathonId },
        include: {
          registrations: {
            where: { userId: user.id },
            select: { id: true },
          },
        },
      })

      if (!hackathon) {
        return NextResponse.json({ error: "Hackathon not found" }, { status: 404 })
      }

      if (hackathon.status !== HackathonStatus.PUBLISHED) {
        return NextResponse.json({ error: "Hackathon is not open for registration" }, { status: 400 })
      }

      const now = new Date()
      if (now > hackathon.registrationDeadline) {
        return NextResponse.json({ error: "Registration deadline has passed" }, { status: 400 })
      }

      // Check if user is already registered
      if (hackathon.registrations.length > 0) {
        return NextResponse.json({ error: "You are already registered for this hackathon" }, { status: 400 })
      }

      // Start a transaction to ensure data consistency
      const result = await prisma.$transaction(async (prisma) => {
        let team = null

        // For team registration, create a team first
        if (registrationType === "TEAM") {
          // Check if team name is already taken for this hackathon
          const existingTeam = await prisma.team.findFirst({
            where: {
              hackathonId,
              name: teamName,
            },
          })

          if (existingTeam) {
            throw new Error("Team name is already taken")
          }

          // Create the team
          team = await prisma.team.create({
            data: {
              name: teamName,
              hackathonId,
              leaderId: user.id,
              inviteCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
              maxMembers: hackathon.maxTeamSize,
            },
          })
        }

        // Create registration with REGISTERED status by default
        const registration = await prisma.registration.create({
          data: {
            hackathonId,
            userId: user.id,
            teamId: team?.id,
            status: "REGISTERED",
            registeredAt: new Date(),
          },
          include: {
            hackathon: {
              select: {
                title: true,
                registrationDeadline: true,
              },
            },
            user: {
              select: {
                fullName: true,
                email: true,
              },
            },
            team: {
              select: {
                id: true,
                name: true,
              },
            },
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

        // For team registration, validate and process team members
        if (registrationType === "TEAM" && team) {
          for (const member of teamMembers) {
            if (!member.userId) {
              console.error('Team member missing userId:', member);
              continue;
            }
            
            // Get user details for the team member
            const memberUser = await prisma.user.findUnique({
              where: { id: member.userId },
              select: { 
                id: true,
                email: true, 
                fullName: true 
              },
            });
            
            if (!memberUser) {
              console.error('Team member not found:', member.userId);
              continue;
            }

            await prisma.teamMember.create({
              data: {
                teamId: team.id,
                userId: member.userId,
                email: memberUser.email,
                name: memberUser.fullName,
                role: "member",
                invitedById: user.id,
              },
            })
          }
        }

        return { registration }
      })

      return NextResponse.json(
        {
          success: true,
          data: result.registration,
          message: registrationType === "TEAM" ? "Team registration successful" : "Registration successful",
        },
        { status: 201 },
      )
    } catch (prismaError: any) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json(
        {
          error: prismaError.message || "Database error",
        },
        { status: 500 },
      )
    }
  } catch (error: any) {
    console.error("Registration error:", error)
    return NextResponse.json(
      {
        error: error.message || "An error occurred during registration",
      },
      { status: 500 },
    )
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
      const registration = await prisma.registration.findUnique({
        where: {
          hackathonId_userId: {
            hackathonId,
            userId: user.id,
          },
        },
        include: {
          hackathon: {
            select: {
              title: true,
              startDate: true,
              endDate: true,
              registrationDeadline: true,
              status: true,
            },
          },
          team: {
            select: {
              id: true,
              name: true,
              members: {
                include: {
                  user: {
                    select: {
                      id: true,
                      fullName: true,
                      email: true,
                      profileImage: true,
                    },
                  },
                },
              },
            },
          },
        },
      })

      if (!registration) {
        return NextResponse.json({ error: "Registration not found" }, { status: 404 })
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
