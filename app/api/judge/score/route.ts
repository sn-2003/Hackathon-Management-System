import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserFromRequest } from "@/lib/auth"
import { UserRole } from "@prisma/client"

export async function POST(request: NextRequest) {
  try {
    const user = getUserFromRequest(request)
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    if (user.role !== UserRole.JUDGE) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    const { submission_id, scores, feedback } = await request.json()

    if (!submission_id || !scores) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    try {
      // Verify judge is assigned to this hackathon
      const submission = await prisma.submission.findUnique({
        where: { id: Number.parseInt(submission_id) },
        include: {
          hackathon: {
            include: {
              judges: {
                where: { userId: user.id },
              },
            },
          },
        },
      })

      if (!submission) {
        return NextResponse.json({ error: "Submission not found" }, { status: 404 })
      }

      if (submission.hackathon.judges.length === 0) {
        return NextResponse.json({ error: "You are not assigned to judge this hackathon" }, { status: 403 })
      }

      // Create or update score
      const existingScore = await prisma.score.findUnique({
        where: {
          submissionId_judgeId: {
            submissionId: Number.parseInt(submission_id),
            judgeId: submission.hackathon.judges[0].id,
          },
        },
      })

      let score
      if (existingScore) {
        score = await prisma.score.update({
          where: { id: existingScore.id },
          data: {
            scores,
            feedback,
            totalScore: Object.values(scores).reduce((sum: number, val: any) => sum + val, 0),
          },
        })
      } else {
        score = await prisma.score.create({
          data: {
            submissionId: Number.parseInt(submission_id),
            judgeId: submission.hackathon.judges[0].id,
            scores,
            feedback,
            totalScore: Object.values(scores).reduce((sum: number, val: any) => sum + val, 0),
          },
        })
      }

      return NextResponse.json({
        success: true,
        data: score,
        message: "Score submitted successfully",
      })
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error) {
    console.error("Error submitting score:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
