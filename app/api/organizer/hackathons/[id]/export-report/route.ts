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
    const format = searchParams.get("format") || "csv"

    try {
      // Verify organizer owns this hackathon
      const hackathon = await prisma.hackathon.findUnique({
        where: { id: hackathonId },
        include: {
          registrations: {
            include: {
              user: {
                select: {
                  fullName: true,
                  email: true,
                  university: true,
                  experienceLevel: true,
                  skills: true
                }
              },
              team: {
                select: {
                  name: true
                }
              }
            }
          },
          teams: {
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
              },
              submissions: {
                select: {
                  title: true,
                  submittedAt: true,
                  isFinal: true
                }
              }
            }
          },
          submissions: {
            include: {
              team: {
                select: {
                  name: true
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
          }
        }
      })

      if (!hackathon) {
        return NextResponse.json({ error: "Hackathon not found" }, { status: 404 })
      }

      if (hackathon.organizerId !== user.id && user.role !== UserRole.ADMIN) {
        return NextResponse.json({ error: "Permission denied" }, { status: 403 })
      }

      if (format === 'csv') {
        // Generate comprehensive CSV report
        const reportData = {
          hackathon: {
            title: hackathon.title,
            description: hackathon.description,
            startDate: hackathon.startDate,
            endDate: hackathon.endDate,
            totalParticipants: hackathon.registrations.length,
            totalTeams: hackathon.teams.length,
            totalSubmissions: hackathon.submissions.length
          },
          participants: hackathon.registrations.map(reg => ({
            name: reg.user.fullName,
            email: reg.user.email,
            university: reg.user.university || '',
            experience: reg.user.experienceLevel || '',
            skills: reg.user.skills?.join('; ') || '',
            team: reg.team?.name || 'No team',
            registeredAt: reg.registeredAt.toISOString(),
            status: reg.status
          })),
          teams: hackathon.teams.map(team => ({
            name: team.name,
            leader: team.leader.fullName,
            leaderEmail: team.leader.email,
            memberCount: team.members.length,
            members: team.members.map(m => m.user?.fullName || m.name).join('; '),
            track: team.track || '',
            submissions: team.submissions.length,
            createdAt: team.createdAt.toISOString()
          })),
          submissions: hackathon.submissions.map(sub => ({
            title: sub.title,
            team: sub.team.name,
            description: sub.description.substring(0, 200) + '...',
            techStack: sub.techStack.join('; '),
            demoUrl: sub.demoUrl || '',
            githubUrl: sub.githubUrl || '',
            track: sub.track || '',
            isFinal: sub.isFinal,
            submittedAt: sub.submittedAt.toISOString(),
            averageScore: sub.scores.length > 0 
              ? sub.scores.reduce((sum, score) => {
                  const criteriaScores = score.scores as any
                  return sum + Object.values(criteriaScores).reduce((a: number, b: any) => a + Number(b), 0)
                }, 0) / sub.scores.length 
              : 0,
            judgeCount: sub.scores.length
          }))
        }

        // Create CSV content
        let csvContent = `# ${hackathon.title} - Comprehensive Report\n`
        csvContent += `Generated on: ${new Date().toISOString()}\n\n`
        
        // Participants section
        csvContent += "# PARTICIPANTS\n"
        csvContent += "Name,Email,University,Experience,Skills,Team,Registered At,Status\n"
        reportData.participants.forEach(p => {
          csvContent += `"${p.name}","${p.email}","${p.university}","${p.experience}","${p.skills}","${p.team}","${p.registeredAt}","${p.status}"\n`
        })
        
        csvContent += "\n# TEAMS\n"
        csvContent += "Team Name,Leader,Leader Email,Member Count,Members,Track,Submissions,Created At\n"
        reportData.teams.forEach(t => {
          csvContent += `"${t.name}","${t.leader}","${t.leaderEmail}","${t.memberCount}","${t.members}","${t.track}","${t.submissions}","${t.createdAt}"\n`
        })
        
        csvContent += "\n# SUBMISSIONS\n"
        csvContent += "Title,Team,Description,Tech Stack,Demo URL,GitHub URL,Track,Final,Submitted At,Average Score,Judge Count\n"
        reportData.submissions.forEach(s => {
          csvContent += `"${s.title}","${s.team}","${s.description}","${s.techStack}","${s.demoUrl}","${s.githubUrl}","${s.track}","${s.isFinal}","${s.submittedAt}","${s.averageScore}","${s.judgeCount}"\n`
        })

        return new NextResponse(csvContent, {
          headers: {
            'Content-Type': 'text/csv',
            'Content-Disposition': `attachment; filename="${hackathon.title.replace(/[^a-zA-Z0-9]/g, '_')}_comprehensive_report.csv"`
          }
        })
      } else if (format === 'pdf') {
        // For PDF generation, you'd typically use a library like puppeteer or jsPDF
        // For now, return a placeholder
        return NextResponse.json({
          success: false,
          error: "PDF export not yet implemented. Please use CSV format."
        }, { status: 501 })
      }

      return NextResponse.json({ error: "Invalid format" }, { status: 400 })
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error) {
    console.error("Error generating report:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}