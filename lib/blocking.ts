import { prisma } from "./prisma"

export async function isUserBlocked(hackathonId: number, userId: number): Promise<{
  isBlocked: boolean;
  reason?: string;
  blockedUntil?: Date | null;
  isPermanent: boolean;
}> {
  try {
    const block = await prisma.blockedParticipant.findFirst({
      where: {
        hackathonId,
        userId,
        OR: [
          { isPermanent: true },
          { 
            blockedUntil: { 
              gte: new Date() 
            } 
          }
        ]
      },
      select: {
        reason: true,
        blockedUntil: true,
        isPermanent: true
      }
    })

    if (block) {
      return {
        isBlocked: true,
        reason: block.reason || undefined,
        blockedUntil: block.blockedUntil,
        isPermanent: block.isPermanent
      }
    }

    return { isBlocked: false, isPermanent: false }
  } catch (error) {
    console.error('Error checking if user is blocked:', error)
    // In case of error, assume user is not blocked to avoid false positives
    return { isBlocked: false, isPermanent: false }
  }
}

export async function getBlockedParticipants(hackathonId: number) {
  try {
    return await prisma.blockedParticipant.findMany({
      where: { hackathonId },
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
      orderBy: { blockedAt: 'desc' }
    })
  } catch (error) {
    console.error('Error fetching blocked participants:', error)
    return []
  }
}
