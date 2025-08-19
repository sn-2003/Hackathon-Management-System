import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserFromRequest } from "@/lib/auth"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = getUserFromRequest(request)
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const submissionId = Number.parseInt(params.id)
    if (isNaN(submissionId)) {
      return NextResponse.json({ error: "Invalid submission ID" }, { status: 400 })
    }

    try {
      const submission = await prisma.submission.findUnique({
        where: { id: submissionId },
        include: {
          hackathon: {
            select: {
              id: true,
              title: true,
              submissionDeadline: true,
              tracks: true,
              judgingCriteria: true
            }
          },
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
                      email: true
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
                      fullName: true
                    }
                  }
                }
              }
            }
          }
        }
      })

      if (!submission) {
        return NextResponse.json({ error: "Submission not found" }, { status: 404 })
      }

      // Check if user has access (team member or judge or organizer)
      const isTeamMember = submission.team.members.some(member => member.userId === user.id)
      const isJudge = submission.scores.some(score => score.judge.userId === user.id)
      const isOrganizer = submission.hackathon && user.role === 'ORGANIZER' // You might want to check specific ownership

      if (!isTeamMember && !isJudge && !isOrganizer && user.role !== 'ADMIN') {
        return NextResponse.json({ error: "Access denied" }, { status: 403 })
      }

      return NextResponse.json({
        success: true,
        data: submission
      })
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error) {
    console.error("Error fetching submission:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = getUserFromRequest(request)
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const submissionId = Number.parseInt(params.id)
    if (isNaN(submissionId)) {
      return NextResponse.json({ error: "Invalid submission ID" }, { status: 400 })
    }

    const {
      title,
      description,
      demo_url,
      github_url,
      tech_stack,
      challenges_faced,
      future_scope,
      track,
      is_final = false
    } = await request.json()

    try {
      // Verify user can edit this submission
      const submission = await prisma.submission.findUnique({
        where: { id: submissionId },
        include: {
          team: {
            include: {
              members: true
            }
          },
          hackathon: {
            select: {
              submissionDeadline: true
            }
          }
        }
      })

      if (!submission) {
        return NextResponse.json({ error: "Submission not found" }, { status: 404 })
      }

      // Check if user is team member
      const isTeamMember = submission.team.members.some(member => member.userId === user.id)
      if (!isTeamMember) {
        return NextResponse.json({ error: "Access denied" }, { status: 403 })
      }

      // Check if submission deadline has passed
      if (new Date() > new Date(submission.hackathon.submissionDeadline)) {
        return NextResponse.json({ error: "Submission deadline has passed" }, { status: 400 })
      }

      // Check if already final
      if (submission.isFinal && is_final) {
        return NextResponse.json({ error: "Final submission cannot be modified" }, { status: 400 })
      }

      // Update submission
      const updatedSubmission = await prisma.submission.update({
        where: { id: submissionId },
        data: {
          title,
          description,
          demoUrl: demo_url,
          githubUrl: github_url,
          techStack: Array.isArray(tech_stack) ? tech_stack : tech_stack?.split(',').map((s: string) => s.trim()).filter((s: string) => s) || [],
          challengesFaced: challenges_faced,
          futureScope: future_scope,
          track,
          isFinal: is_final,
          updatedAt: new Date()
        },
        include: {
          hackathon: {
            select: {
              title: true
            }
          },
          team: {
            select: {
              name: true
            }
          }
        }
      })

      // If this is a final submission, send notifications
      if (is_final && !submission.isFinal) {
        // TODO: Send email notifications to organizers and judges
        // TODO: Broadcast WebSocket event for real-time updates
      }

      return NextResponse.json({
        success: true,
        data: updatedSubmission,
        message: is_final ? "Project submitted successfully!" : "Draft saved successfully"
      })
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error) {
    console.error("Error updating submission:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}