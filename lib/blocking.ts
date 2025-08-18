import { prisma } from "./prisma"

export async function isUserBlocked(hackathonId: number, userId: number): Promise<{
  isBlocked: boolean;
  reason?: string;
  blockedAt?: Date;
  blockedById?: number;
}> {
  try {
    const block = await prisma.blockedParticipant.findFirst({
      where: {
        hackathonId,
        userId,
        createdAt: {
          gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
        }
      },
      select: {
        reason: true,
        createdAt: true,
        blockedById: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    if (block) {
      return {
        isBlocked: true,
        reason: block.reason || undefined,
        blockedAt: block.createdAt,
        blockedById: block.blockedById
      }
    }

    return { isBlocked: false }
  } catch (error) {
    console.error('Error checking if user is blocked:', error)
    // In case of error, assume user is not blocked to avoid false positives
    return { isBlocked: false }
  }
}

export async function getBlockedParticipants(hackathonId: number) {
  try {
    return await prisma.blockedParticipant.findMany({
      where: { 
        hackathonId,
        createdAt: {
          gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
        }
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            profileImage: true
          }
        },
        blockedBy: {
          select: {
            id: true,
            fullName: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })
  } catch (error) {
    console.error('Error fetching blocked participants:', error)
    return []
  }
}
