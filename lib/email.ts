import nodemailer from 'nodemailer'
import { User, Hackathon, Registration, Team } from '@/lib/types'

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  })
}

// Email templates
const getEmailTemplate = (type: string, data: any) => {
  const baseStyle = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9fafb;">
      <div style="background-color: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #2563eb; margin: 0; font-size: 24px;">HackForge</h1>
          <p style="color: #6b7280; margin: 5px 0 0 0;">Where Innovation Meets Opportunity</p>
        </div>
  `

  const baseFooter = `
        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; text-align: center;">
          <p style="color: #6b7280; font-size: 14px; margin: 0;">
            Best regards,<br>
            The HackForge Team
          </p>
          <div style="margin-top: 15px;">
            <a href="${process.env.NEXT_PUBLIC_APP_URL}" style="color: #2563eb; text-decoration: none; font-size: 14px;">Visit HackForge</a>
          </div>
        </div>
      </div>
    </div>
  `

  switch (type) {
    case 'registration-confirmation':
      return `
        ${baseStyle}
        <h2 style="color: #1f2937; margin-bottom: 20px;">Registration Confirmed! 🎉</h2>
        <p style="color: #374151; line-height: 1.6; margin-bottom: 15px;">
          Hi ${data.user.fullName},
        </p>
        <p style="color: #374151; line-height: 1.6; margin-bottom: 20px;">
          Congratulations! You've successfully registered for <strong>${data.hackathon.title}</strong>.
        </p>
        <div style="background-color: #f3f4f6; padding: 20px; border-radius: 6px; margin: 20px 0;">
          <h3 style="color: #1f2937; margin: 0 0 15px 0;">Event Details:</h3>
          <ul style="color: #374151; margin: 0; padding-left: 20px;">
            <li><strong>Start Date:</strong> ${new Date(data.hackathon.startDate).toLocaleDateString()}</li>
            <li><strong>End Date:</strong> ${new Date(data.hackathon.endDate).toLocaleDateString()}</li>
            <li><strong>Registration Deadline:</strong> ${new Date(data.hackathon.registrationDeadline).toLocaleDateString()}</li>
            <li><strong>Format:</strong> ${data.hackathon.isOnline ? 'Online' : data.hackathon.location}</li>
          </ul>
        </div>
        <p style="color: #374151; line-height: 1.6;">
          We'll send you more details as the event approaches. Start preparing your ideas!
        </p>
        ${baseFooter}
      `

    case 'team-invitation':
      return `
        ${baseStyle}
        <h2 style="color: #1f2937; margin-bottom: 20px;">Team Invitation 👥</h2>
        <p style="color: #374151; line-height: 1.6; margin-bottom: 15px;">
          Hi ${data.invitee.name},
        </p>
        <p style="color: #374151; line-height: 1.6; margin-bottom: 20px;">
          You've been invited to join team <strong>${data.team.name}</strong> for the hackathon <strong>${data.hackathon.title}</strong>.
        </p>
        <div style="background-color: #dbeafe; padding: 20px; border-radius: 6px; margin: 20px 0; text-align: center;">
          <h3 style="color: #1e40af; margin: 0 0 10px 0;">Invite Code</h3>
          <p style="font-size: 24px; font-weight: bold; color: #1e40af; margin: 0; letter-spacing: 2px;">
            ${data.team.inviteCode}
          </p>
        </div>
        <p style="color: #374151; line-height: 1.6;">
          Use this invite code to join the team on the platform.
        </p>
        ${baseFooter}
      `

    case 'submission-reminder':
      return `
        ${baseStyle}
        <h2 style="color: #1f2937; margin-bottom: 20px;">Submission Reminder ⏰</h2>
        <p style="color: #374151; line-height: 1.6; margin-bottom: 15px;">
          Hi ${data.user.fullName},
        </p>
        <p style="color: #374151; line-height: 1.6; margin-bottom: 20px;">
          This is a friendly reminder that the submission deadline for <strong>${data.hackathon.title}</strong> is approaching.
        </p>
        <div style="background-color: #fef3c7; padding: 20px; border-radius: 6px; margin: 20px 0; text-align: center;">
          <h3 style="color: #92400e; margin: 0 0 10px 0;">⏰ Deadline</h3>
          <p style="font-size: 18px; font-weight: bold; color: #92400e; margin: 0;">
            ${new Date(data.hackathon.submissionDeadline).toLocaleDateString()} at ${new Date(data.hackathon.submissionDeadline).toLocaleTimeString()}
          </p>
        </div>
        <p style="color: #374151; line-height: 1.6;">
          Don't miss out! Submit your project before the deadline.
        </p>
        ${baseFooter}
      `

    case 'hackathon-announcement':
      return `
        ${baseStyle}
        <h2 style="color: #1f2937; margin-bottom: 20px;">📢 ${data.announcement.title}</h2>
        <p style="color: #374151; line-height: 1.6; margin-bottom: 15px;">
          Hi ${data.user.fullName},
        </p>
        <p style="color: #374151; line-height: 1.6; margin-bottom: 20px;">
          New announcement for <strong>${data.hackathon.title}</strong>:
        </p>
        <div style="background-color: #f3f4f6; padding: 20px; border-radius: 6px; margin: 20px 0;">
          <div style="color: #374151; line-height: 1.6; white-space: pre-wrap;">
            ${data.announcement.content}
          </div>
        </div>
        ${baseFooter}
      `

    case 'judging-assigned':
      return `
        ${baseStyle}
        <h2 style="color: #1f2937; margin-bottom: 20px;">Judge Assignment 👨‍⚖️</h2>
        <p style="color: #374151; line-height: 1.6; margin-bottom: 15px;">
          Hi ${data.judge.fullName},
        </p>
        <p style="color: #374151; line-height: 1.6; margin-bottom: 20px;">
          You've been assigned as a judge for <strong>${data.hackathon.title}</strong>.
        </p>
        <div style="background-color: #f3f4f6; padding: 20px; border-radius: 6px; margin: 20px 0;">
          <h3 style="color: #1f2937; margin: 0 0 15px 0;">Your Expertise Areas:</h3>
          <ul style="color: #374151; margin: 0; padding-left: 20px;">
            ${data.expertiseAreas.map((area: string) => `<li>${area}</li>`).join('')}
          </ul>
        </div>
        <p style="color: #374151; line-height: 1.6;">
          The judging phase will begin after the submission deadline. We'll notify you when it's time to start evaluating projects.
        </p>
        ${baseFooter}
      `

    default:
      return `
        ${baseStyle}
        <h2 style="color: #1f2937; margin-bottom: 20px;">HackForge Notification</h2>
        <p style="color: #374151; line-height: 1.6;">
          You have a new notification from HackForge.
        </p>
        ${baseFooter}
      `
  }
}

// Email service functions
export const sendEmail = async (to: string, subject: string, html: string) => {
  try {
    const transporter = createTransporter()
    
    const mailOptions = {
      from: `"HackForge" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
      to,
      subject,
      html,
    }

    const result = await transporter.sendMail(mailOptions)
    console.log('Email sent successfully:', result.messageId)
    return { success: true, messageId: result.messageId }
  } catch (error) {
    if (error) {
      console.error('Error sending email:', error)
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
      return { success: false, error: errorMessage }
    }
  }
}

export const sendRegistrationConfirmation = async (user: User, hackathon: Hackathon) => {
  const subject = `Registration Confirmed - ${hackathon.title}`
  const html = getEmailTemplate('registration-confirmation', { user, hackathon })
  return sendEmail(user.email, subject, html)
}

export const sendTeamInvitation = async (invitee: { name: string, email: string }, team: Team, hackathon: Hackathon) => {
  const subject = `Team Invitation - ${hackathon.title}`
  const html = getEmailTemplate('team-invitation', { invitee, team, hackathon })
  return sendEmail(invitee.email, subject, html)
}

export const sendSubmissionReminder = async (user: User, hackathon: Hackathon) => {
  const subject = `Submission Reminder - ${hackathon.title}`
  const html = getEmailTemplate('submission-reminder', { user, hackathon })
  return sendEmail(user.email, subject, html)
}

export const sendHackathonAnnouncement = async (user: User, hackathon: Hackathon, announcement: any) => {
  const subject = `${announcement.title} - ${hackathon.title}`
  const html = getEmailTemplate('hackathon-announcement', { user, hackathon, announcement })
  return sendEmail(user.email, subject, html)
}

export const sendJudgeAssignment = async (judge: User, hackathon: Hackathon, expertiseAreas: string[]) => {
  const subject = `Judge Assignment - ${hackathon.title}`
  const html = getEmailTemplate('judging-assigned', { judge, hackathon, expertiseAreas })
  return sendEmail(judge.email, subject, html)
}

// Bulk email functions
export const sendBulkEmails = async (recipients: { email: string, data: any }[], template: string, subject: string) => {
  const results = []
  
  for (const recipient of recipients) {
    try {
      const html = getEmailTemplate(template, recipient.data)
      const result = await sendEmail(recipient.email, subject, html)
      results.push({ email: recipient.email, ...result })
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
      results.push({ email: recipient.email, success: false, error: errorMessage })
    }
  }
  
  return results
}