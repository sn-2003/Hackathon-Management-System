import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserFromRequest } from "@/lib/auth"
import { UserRole } from "@prisma/client"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  // Ensure params is resolved
  const resolvedParams = await Promise.resolve(params)
  try {
    const user = getUserFromRequest(request)
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    if (user.role !== UserRole.ORGANIZER && user.role !== UserRole.ADMIN) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    const hackathonId = Number.parseInt(resolvedParams.id)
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

      const submissions = await prisma.submission.findMany({
        where: { hackathonId },
        include: {
          team: {
            include: {
              leader: {
                select: {
                  fullName: true,
                  email: true,
                }
              },
              members: {
                include: {
                  user: {
                    select: {
                      fullName: true,
                      email: true,
                    }
                  }
                }
              }
            }
          },
          scores: {
            include: {
              judge: {
                include: {
                  user: {
                    select: {
                      fullName: true,
                    }
                  }
                }
              }
            }
          }
        },
        orderBy: { submittedAt: "desc" }
      })

      // Calculate average scores
      const submissionsWithScores = submissions.map(submission => {
        const scores = submission.scores
        let totalScore = 0
        const judgeCount = scores.length

        if (judgeCount > 0) {
          scores.forEach(score => {
            const criteriaScores = score.scores as any
            let submissionScore = 0
            
            // Calculate weighted average based on criteria
            Object.keys(criteriaScores).forEach(criterion => {
              submissionScore += criteriaScores[criterion] || 0
            })
            
            totalScore += submissionScore
          })
        }

        const averageScore = judgeCount > 0 ? totalScore / judgeCount : 0

        return {
          ...submission,
          averageScore,
          judgeCount,
        }
      })

      return NextResponse.json({
        success: true,
        data: submissionsWithScores,
      })
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error) {
    console.error("Error fetching submissions:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}