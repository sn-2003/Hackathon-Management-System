import { NextResponse, type NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserFromRequest } from "@/lib/auth"
import { UserRole } from "@prisma/client"

// Define the type for the blocked participant where input
type BlockedParticipantWhereInput = {
  hackathonId: number
  userId?: number
}

// Extend the Prisma client to include the blockedParticipant model
type PrismaClientWithBlockedParticipant = typeof prisma & {
  blockedParticipant: {
    findFirst: (args: { where: BlockedParticipantWhereInput }) => Promise<any>
    update: (args: { where: { id: number }, data: any, include: any }) => Promise<any>
    create: (args: { data: any, include: any }) => Promise<any>
    deleteMany: (args: { where: BlockedParticipantWhereInput }) => Promise<any>
    findMany: (args: { 
      where: BlockedParticipantWhereInput, 
      include: any,
      orderBy?: Array<{ [key: string]: 'asc' | 'desc' }>
    }) => Promise<any[]>
  }
}

const prismaWithBlockedParticipant = prisma as unknown as PrismaClientWithBlockedParticipant

type BlockParticipantData = {
  userId: number
  reason?: string
  isPermanent?: boolean
  blockedUntil?: string | null
}

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getUserFromRequest(request as unknown as NextRequest)
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    if (user.role !== UserRole.ORGANIZER && user.role !== UserRole.ADMIN) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    const hackathonId = parseInt(params.id, 10)
    if (isNaN(hackathonId)) {
      return NextResponse.json({ error: "Invalid hackathon ID" }, { status: 400 })
    }

    const { userId, reason, isPermanent = false, blockedUntil }: BlockParticipantData = await request.json()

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

    // Check if user is already blocked
    const existingBlock = await prismaWithBlockedParticipant.blockedParticipant.findFirst({
      where: {
        hackathonId,
        userId
      }
    })

    const blockData = {
      hackathon: { connect: { id: hackathonId } },
      user: { connect: { id: userId } },
      blockedByUser: { connect: { id: user.id } },
      reason: reason || null,
      isPermanent,
      blockedAt: new Date(),
      blockedUntil: isPermanent ? null : (blockedUntil ? new Date(blockedUntil) : null)
    }

    const blockedParticipant = existingBlock
      ? await prismaWithBlockedParticipant.blockedParticipant.update({
          where: { id: existingBlock.id },
          data: blockData,
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                email: true
              }
            },
            blockedByUser: {
              select: {
                id: true,
                fullName: true
              }
            }
          }
        })
: await prismaWithBlockedParticipant.blockedParticipant.create({
          data: blockData,
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                email: true
              }
            },
            blockedByUser: {
              select: {
                id: true,
                fullName: true
              }
            }
          }
        })

    return NextResponse.json({
      success: true,
      data: blockedParticipant
    })

  } catch (error) {
    console.error("Error blocking participant:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getUserFromRequest(request as unknown as NextRequest)
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const hackathonId = parseInt(params.id, 10)
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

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

    // Unblock the participant
    await prismaWithBlockedParticipant.blockedParticipant.deleteMany({
      where: {
        hackathonId,
        userId: parseInt(userId, 10)
      }
    })

    return NextResponse.json({
      success: true,
      message: "Participant unblocked successfully"
    })

  } catch (error) {
    console.error("Error unblocking participant:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getUserFromRequest(request as unknown as NextRequest)
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const hackathonId = parseInt(params.id, 10)
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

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

    // Build the where clause
    const where: BlockedParticipantWhereInput = { hackathonId }
    
    // If userId is provided, only get that specific user's block status
    if (userId) {
      where.userId = parseInt(userId, 10)
    }

    // Get blocked participants
    const blockedParticipants = await prismaWithBlockedParticipant.blockedParticipant.findMany({
      where,
      orderBy: [
      {
        createdAt: 'desc'
      }
    ],
    include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            profileImage: true
          }
        },
        blockedByUser: {
          select: {
            id: true,
            fullName: true
          }
        }
      },
    })

    // If userId was provided, return just that user's block status or null
    if (userId) {
      const response = blockedParticipants.map(blocked => ({
        ...blocked,
        blockedAt: blocked.blockedAt?.toISOString()
      }))
      return NextResponse.json({
        success: true,
        data: response[0] || null
      })
    }

    const response = blockedParticipants.map(blocked => ({
      ...blocked,
      blockedAt: blocked.blockedAt?.toISOString()
    }))
    return NextResponse.json({
      success: true,
      data: response
    })

  } catch (error) {
    console.error("Error fetching blocked participants:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
