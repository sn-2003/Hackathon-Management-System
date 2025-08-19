import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserFromRequest } from "@/lib/auth"
import { UserRole } from "@prisma/client"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = getUserFromRequest(request)
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    if (user.role !== UserRole.JUDGE) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    const hackathonId = Number.parseInt(params.id)
    if (isNaN(hackathonId)) {
      return NextResponse.json({ error: "Invalid hackathon ID" }, { status: 400 })
    }

    try {
      // Verify judge is assigned to this hackathon
      const judgeAssignment = await prisma.judge.findUnique({
        where: {
          hackathonId_userId: {
            hackathonId,
            userId: user.id
          }
        }
      })

      if (!judgeAssignment) {
        return NextResponse.json({ error: "You are not assigned to judge this hackathon" }, { status: 403 })
      }

      // Get all submissions for this hackathon
      const submissions = await prisma.submission.findMany({
        where: {
          hackathonId,
          isFinal: true
        },
        include: {
          team: {
            include: {
              leader: {
                select: {
                  fullName: true,
                  email: true
                }
              },
              members: {
                include: {
                  user: {
                    select: {
                      fullName: true,
                      email: true,
                      githubUrl: true,
                      linkedinUrl: true
                    }
                  }
                }
              }
            }
          },
          scores: {
            where: {
              judgeId: judgeAssignment.id
            },
            select: {
              id: true,
              scores: true,
              hiringScore: true,
              feedback: true,
              scoredAt: true
            }
          }
        },
        orderBy: {
          submittedAt: 'asc'
        }
      })

      // Add scoring status to each submission
      const submissionsWithStatus = submissions.map(submission => ({
        ...submission,
        isScored: submission.scores.length > 0,
        myScore: submission.scores[0] || null
      }))

      return NextResponse.json({
        success: true,
        data: submissionsWithStatus
      })
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error) {
    console.error("Error fetching submissions for judging:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}