import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const hackathonId = Number.parseInt(params.id)
    if (isNaN(hackathonId)) {
      return NextResponse.json({ error: "Invalid hackathon ID" }, { status: 400 })
    }

    try {
      // Get hackathon
      const hackathon = await prisma.hackathon.findUnique({
        where: { id: hackathonId },
      })

      if (!hackathon) {
        return NextResponse.json({ error: "Hackathon not found" }, { status: 404 })
      }

      // Only show results for completed hackathons
      if (hackathon.status !== "COMPLETED") {
        return NextResponse.json({ error: "Results not available yet" }, { status: 400 })
      }

      // Get all submissions with scores
      const submissions = await prisma.submission.findMany({
        where: {
          hackathonId,
          isFinal: true,
        },
        include: {
          team: {
            include: {
              members: {
                include: {
                  user: {
                    select: {
                      fullName: true,
                      profileImage: true,
                      githubUrl: true,
                      linkedinUrl: true,
                    },
                  },
                },
              },
            },
          },
          scores: {
            include: {
              judge: {
                include: {
                  user: {
                    select: {
                      fullName: true,
                    },
                  },
                },
              },
            },
          },
        },
      })

      // Calculate average scores and rankings
      const submissionsWithScores = submissions.map((submission) => {
        const scores = submission.scores
        let totalScore = 0
        let totalHiringScore = 0
        const judgeCount = scores.length

        scores.forEach((score) => {
          // Calculate weighted average based on judging criteria
          const criteriaScores = score.scores as any
          let submissionScore = 0

          if (hackathon.judgingCriteria) {
            const criteria = hackathon.judgingCriteria as any
            Object.keys(criteria).forEach((criterion) => {
              const weight = criteria[criterion] / 100
              const scoreValue = criteriaScores[criterion] || 0
              submissionScore += scoreValue * weight
            })
          }

          totalScore += submissionScore
          if ((score as any).hiringScore) {
            totalHiringScore += (score as any).hiringScore
          }
        })

        const averageScore = judgeCount > 0 ? totalScore / judgeCount : 0
        const averageHiringScore = judgeCount > 0 ? totalHiringScore / judgeCount : 0

        return {
          ...submission,
          averageScore,
          averageHiringScore,
          judgeCount,
        }
      })

      // Sort by average score (descending)
      submissionsWithScores.sort((a, b) => b.averageScore - a.averageScore)

      // Add rankings
      const rankedSubmissions = submissionsWithScores.map((submission, index) => ({
        ...submission,
        rank: index + 1,
      }))

      return NextResponse.json({
        success: true,
        data: {
          hackathon,
          submissions: rankedSubmissions,
        },
      })
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error) {
    console.error("Error fetching results:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
