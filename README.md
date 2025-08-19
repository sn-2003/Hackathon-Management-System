# HackForge - Complete Hackathon Management Platform

A comprehensive platform for organizing and participating in hackathons, featuring real-time collaboration, advanced judging systems, and complete event management tools.

## 🚀 Features

### For Organizers
- **Complete Event Management**: Create, configure, and manage hackathons from start to finish
- **Advanced Analytics**: Comprehensive reporting and insights into participant engagement
- **Live Dashboard**: Real-time monitoring of event progress and participant activity
- **Judging System**: Robust scoring and evaluation tools with weighted criteria
- **Communication Tools**: Announcements, email notifications, and participant management
- **File Management**: Handle project submissions with multiple file types
- **Team Management**: Monitor team formation and collaboration

### For Participants
- **Easy Registration**: Streamlined registration process with team formation
- **Project Submission**: Complete submission system with file uploads and version control
- **Team Collaboration**: Real-time chat and collaboration tools
- **Progress Tracking**: Monitor submission status and deadlines
- **Real-time Updates**: Live notifications and announcements

### For Judges
- **Advanced Scoring Interface**: Comprehensive evaluation tools with weighted criteria
- **File Review System**: Access to all submission materials and project files
- **Feedback System**: Provide detailed feedback to teams
- **Progress Tracking**: Monitor judging progress across all submissions

## 🛠 Technology Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: PostgreSQL
- **Authentication**: JWT with bcrypt
- **File Storage**: Local file system with multer
- **Real-time**: Socket.IO (WebSocket)
- **Email**: Nodemailer
- **UI Components**: Radix UI, shadcn/ui
- **Forms**: React Hook Form with Zod validation

## 📋 Prerequisites

- Node.js 18+ 
- PostgreSQL database
- SMTP email service (Gmail, SendGrid, etc.)

## 🚀 Quick Start

1. **Clone and Install**
   ```bash
   git clone <repository-url>
   cd hackforge
   npm install
   ```

2. **Environment Setup**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Database Setup**
   ```bash
   npx prisma migrate dev
   npx prisma generate
   npm run seed  # Optional: Add sample data
   ```

4. **Start Development Server**
   ```bash
   npm run dev
   ```

5. **Access the Application**
   - Open http://localhost:3000
   - Register as different user types to explore features

## 📁 Project Structure

```
├── app/                          # Next.js app directory
│   ├── api/                      # API routes
│   │   ├── auth/                 # Authentication endpoints
│   │   ├── hackathons/           # Hackathon management
│   │   ├── submissions/          # Project submissions
│   │   ├── judge/                # Judging system
│   │   ├── organizer/            # Organizer tools
│   │   ├── participant/          # Participant features
│   │   ├── notifications/        # Email & notifications
│   │   └── chat/                 # Real-time chat
│   ├── auth/                     # Authentication pages
│   ├── hackathons/               # Public hackathon pages
│   ├── organizer/                # Organizer dashboard
│   ├── participant/              # Participant dashboard
│   ├── judge/                    # Judge dashboard
│   └── submissions/              # Submission management
├── components/                   # Reusable components
│   ├── auth/                     # Authentication components
│   ├── ui/                       # UI components (shadcn/ui)
│   ├── submissions/              # Submission-related components
│   ├── judging/                  # Judging interface components
│   ├── analytics/                # Analytics and reporting
│   ├── realtime/                 # Real-time features
│   ├── chat/                     # Chat components
│   └── organizer/                # Organizer-specific components
├── lib/                          # Utility libraries
│   ├── prisma.ts                 # Database client
│   ├── auth.ts                   # Authentication utilities
│   ├── email.ts                  # Email service
│   ├── file-storage.ts           # File management
│   ├── websocket.ts              # WebSocket utilities
│   └── types.ts                  # TypeScript definitions
└── prisma/                       # Database schema and migrations
```

## 🔧 Configuration

### Database Configuration
The application uses PostgreSQL with Prisma ORM. Update your `DATABASE_URL` in the `.env` file:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/hackforge"
```

### Email Configuration
Configure SMTP settings for email notifications:

```env
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
```

### File Upload Configuration
Configure file upload limits and storage:

```env
MAX_FILE_SIZE="52428800"  # 50MB
UPLOAD_DIR="public/uploads"
```

## 👥 User Roles

### Organizer
- Create and manage hackathons
- Monitor participant registration and team formation
- Assign judges and manage evaluation process
- Send announcements and communications
- Access comprehensive analytics and reporting
- Export participant and submission data

### Participant
- Register for hackathons (individual or team)
- Form or join teams with invite codes
- Submit projects with files and documentation
- Collaborate with team members via chat
- Track submission status and deadlines
- Receive real-time updates and notifications

### Judge
- Evaluate submissions using weighted criteria
- Provide detailed feedback to teams
- Access all submission materials and files
- Track judging progress across assignments
- Participate in hiring assessments (for hiring hackathons)

### Admin
- Full platform access and management
- User role management
- System monitoring and maintenance
- Global analytics and reporting

## 📊 Analytics & Reporting

### Real-time Analytics
- Live participant activity monitoring
- Team formation and collaboration tracking
- Submission progress and deadline monitoring
- Chat activity and engagement metrics

### Comprehensive Reports
- Participant demographics and skill analysis
- Team formation patterns and success rates
- Submission quality and completion rates
- Judge evaluation consistency and feedback
- Export capabilities (CSV, PDF)

## 🔄 Real-time Features

### WebSocket Integration
- Live chat for team collaboration
- Real-time notifications and announcements
- Live activity feeds for organizers
- Instant updates on submissions and scoring

### Notification System
- Email notifications for key events
- In-app real-time notifications
- Customizable notification preferences
- Bulk communication tools for organizers

## 📁 File Management

### Supported File Types
- **Documents**: PDF, DOC, DOCX, PPT, PPTX
- **Archives**: ZIP, RAR, TAR.GZ
- **Videos**: MP4, MOV, AVI, WebM
- **Images**: JPG, PNG, GIF, WebP

### File Organization
- Automatic file categorization by type
- Secure file storage with access controls
- File size validation and compression
- Organized storage by hackathon and team

## 🏆 Judging System

### Advanced Scoring
- Weighted criteria evaluation (customizable percentages)
- Numerical scoring with visual feedback
- Hiring assessments for recruitment hackathons
- Draft saving and final submission workflow

### Judge Management
- Judge assignment with expertise matching
- Progress tracking across all submissions
- Feedback collection and team communication
- Score aggregation and ranking calculation

## 🔐 Security Features

- JWT-based authentication with secure password hashing
- Role-based access control (RBAC)
- File upload validation and sanitization
- SQL injection protection via Prisma
- XSS protection and input sanitization

## 🚀 Deployment

### Production Setup
1. Set up PostgreSQL database
2. Configure environment variables
3. Run database migrations
4. Set up file storage (local or cloud)
5. Configure email service
6. Deploy to your preferred platform

### Environment Variables
See `.env.example` for all required configuration options.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Contact the development team

## 🔮 Future Enhancements

- **Payment Integration**: Stripe integration for paid hackathons
- **Advanced Chat**: File sharing, voice/video calls
- **Mobile App**: React Native companion app
- **AI Features**: Automated team matching, project recommendations
- **Integration APIs**: Third-party service integrations
- **Advanced Analytics**: Machine learning insights and predictions

---

Built with ❤️ for the developer community