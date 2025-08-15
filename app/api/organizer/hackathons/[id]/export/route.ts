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

    if (user.role !== UserRole.ORGANIZER && user.role !== UserRole.ADMIN) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    const hackathonId = Number.parseInt(params.id)
    if (isNaN(hackathonId)) {
      return NextResponse.json({ error: "Invalid hackathon ID" }, { status: 400 })
    }

    const { searchParams } = new URL(request.url)
    const type = searchParams.get("type") || "participants"

    try {
      // Verify organizer owns this hackathon
      const hackathon = await prisma.hackathon.findUnique({
        where: { id: hackathonId },
        select: { organizerId: true, title: true }
      })

      if (!hackathon) {
        return NextResponse.json({ error: "Hackathon not found" }, { status: 404 })
      }

      if (hackathon.organizerId !== user.id && user.role !== UserRole.ADMIN) {
        return NextResponse.json({ error: "Permission denied" }, { status: 403 })
      }

      let csvData = ""
      let filename = ""

      switch (type) {
        case "participants":
          const participants = await prisma.registration.findMany({
            where: { hackathonId },
            include: {
              user: {
                select: {
                  fullName: true,
                  email: true,
                  university: true,
                  experienceLevel: true,
                  skills: true,
                  githubUrl: true,
                  linkedinUrl: true,
                  location: true,
                  phone: true,
                }
              },
              team: {
                select: {
                  name: true,
                }
              }
            }
          })

          const participantHeaders = [
            "Name", "Email", "Status", "University", "Experience Level", 
            "Skills", "Team", "GitHub", "LinkedIn", "Location", "Phone", "Registered At"
          ]
          
          csvData = participantHeaders.join(",") + "\n"
          csvData += participants.map(p => [
            `"${p.user.fullName}"`,
            `"${p.user.email}"`,
            `"${p.status}"`,
            `"${p.user.university || ''}"`,
            `"${p.user.experienceLevel || ''}"`,
            `"${p.user.skills?.join('; ') || ''}"`,
            `"${p.team?.name || 'No team'}"`,
            `"${p.user.githubUrl || ''}"`,
            `"${p.user.linkedinUrl || ''}"`,
            `"${p.user.location || ''}"`,
            `"${p.user.phone || ''}"`,
            `"${p.registeredAt.toISOString()}"`
          ].join(",")).join("\n")
          
          filename = `${hackathon.title.replace(/[^a-zA-Z0-9]/g, '_')}_participants.csv`
          break

        case "teams":
          const teams = await prisma.team.findMany({
            where: { hackathonId },
            include: {
              leader: {
                select: { fullName: true, email: true }
              },
              members: {
                include: {
                  user: {
                    select: { fullName: true, email: true }
                  }
                }
              },
              submissions: {
                select: { title: true, submittedAt: true }
              }
            }
          })

          const teamHeaders = [
            "Team Name", "Leader", "Leader Email", "Members Count", 
            "Members", "Track", "Invite Code", "Submissions", "Created At"
          ]
          
          csvData = teamHeaders.join(",") + "\n"
          csvData += teams.map(t => [
            `"${t.name}"`,
            `"${t.leader.fullName}"`,
            `"${t.leader.email}"`,
            `"${t.members.length}"`,
            `"${t.members.map(m => m.user?.fullName || m.name).join('; ')}"`,
            `"${t.track || ''}"`,
            `"${t.inviteCode}"`,
            `"${t.submissions.length}"`,
            `"${t.createdAt.toISOString()}"`
          ].join(",")).join("\n")
          
          filename = `${hackathon.title.replace(/[^a-zA-Z0-9]/g, '_')}_teams.csv`
          break

        case "submissions":
          const submissions = await prisma.submission.findMany({
            where: { hackathonId },
            include: {
              team: {
                select: { name: true }
              },
              scores: {
                include: {
                  judge: {
                    include: {
                      user: {
                        select: { fullName: true }
                      }
                    }
                  }
                }
              }
            }
          })

          const submissionHeaders = [
            "Title", "Team", "Description", "Demo URL", "GitHub URL", 
            "Tech Stack", "Track", "Average Score", "Judges Count", "Submitted At"
          ]
          
          csvData = submissionHeaders.join(",") + "\n"
          csvData += submissions.map(s => {
            const avgScore = s.scores.length > 0 
              ? s.scores.reduce((sum, score) => sum + (score.scores as any).total || 0, 0) / s.scores.length 
              : 0
            
            return [
              `"${s.title}"`,
              `"${s.team.name}"`,
              `"${s.description.replace(/"/g, '""')}"`,
              `"${s.demoUrl || ''}"`,
              `"${s.githubUrl || ''}"`,
              `"${s.techStack.join('; ')}"`,
              `"${s.track || ''}"`,
              `"${avgScore.toFixed(2)}"`,
              `"${s.scores.length}"`,
              `"${s.submittedAt.toISOString()}"`
            ].join(",")
          }).join("\n")
          
          filename = `${hackathon.title.replace(/[^a-zA-Z0-9]/g, '_')}_submissions.csv`
          break

        default:
          return NextResponse.json({ error: "Invalid export type" }, { status: 400 })
      }

      return new NextResponse(csvData, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="${filename}"`,
        },
      })
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error) {
    console.error("Error exporting data:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}