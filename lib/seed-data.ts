import { prisma } from '@/lib/prisma';
import { hashPassword } from '@/lib/auth';
import { UserRole, HackathonMode, HackathonStatus, RegistrationStatus, TeamMemberStatus } from '@prisma/client';

export const seedDatabase = async () => {
  try {
    // Check if data already exists
    const existingUsers = await prisma.user.count();
    if (existingUsers > 0) {
      console.log('Database already seeded');
      return;
    }

    console.log('Seeding database with sample data...');

    // Create sample users
    const users = [
      {
        email: 'admin@startupgram.com',
        password: 'admin123',
        fullName: 'Admin User',
        role: UserRole.ADMIN,
        bio: 'Platform administrator',
      },
      {
        email: 'organizer1@example.com',
        password: 'password123',
        fullName: 'Tech Startup Inc',
        role: UserRole.ORGANIZER,
        bio: 'We organize innovative hackathons for the tech community',
        location: 'San Francisco, CA',
      },
      {
        email: 'organizer2@example.com',
        password: 'password123',
        fullName: 'Innovation Labs',
        role: UserRole.ORGANIZER,
        bio: 'Driving innovation through competitive programming',
        location: 'New York, NY',
      },
      {
        email: 'judge1@example.com',
        password: 'password123',
        fullName: 'Sarah Johnson',
        role: UserRole.JUDGE,
        bio: 'Senior Software Engineer with 10+ years experience',
        githubUrl: 'https://github.com/sarahjohnson',
        linkedinUrl: 'https://linkedin.com/in/sarahjohnson',
      },
      {
        email: 'judge2@example.com',
        password: 'password123',
        fullName: 'Michael Chen',
        role: UserRole.JUDGE,
        bio: 'CTO and Tech Entrepreneur',
        githubUrl: 'https://github.com/michaelchen',
        linkedinUrl: 'https://linkedin.com/in/michaelchen',
      },
      {
        email: 'participant1@example.com',
        password: 'password123',
        fullName: 'Alice Cooper',
        role: UserRole.PARTICIPANT,
        bio: 'Full-stack developer passionate about AI/ML',
        githubUrl: 'https://github.com/alicecooper',
        linkedinUrl: 'https://linkedin.com/in/alicecooper',
        university: 'Stanford University',
        experienceLevel: 'intermediate',
        skills: ['JavaScript', 'Python', 'React', 'Machine Learning'],
      },
      {
        email: 'participant2@example.com',
        password: 'password123',
        fullName: 'Bob Wilson',
        role: UserRole.PARTICIPANT,
        bio: 'Computer Science student interested in blockchain',
        githubUrl: 'https://github.com/bobwilson',
        linkedinUrl: 'https://linkedin.com/in/bobwilson',
        university: 'MIT',
        experienceLevel: 'beginner',
        skills: ['Java', 'Solidity', 'Web3', 'Smart Contracts'],
      },
      {
        email: 'participant3@example.com',
        password: 'password123',
        fullName: 'Emma Davis',
        role: UserRole.PARTICIPANT,
        bio: 'UX Designer who codes',
        githubUrl: 'https://github.com/emmadavis',
        linkedinUrl: 'https://linkedin.com/in/emmadavis',
        portfolioUrl: 'https://emmadavis.design',
        university: 'UC Berkeley',
        experienceLevel: 'intermediate',
        skills: ['JavaScript', 'React', 'UI/UX Design', 'Figma'],
      },
    ];

    const createdUsers = [];
    
    for (const userData of users) {
      const hashedPassword = await hashPassword(userData.password);
      const user = await prisma.user.create({
        data: {
          email: userData.email,
          passwordHash: hashedPassword,
          fullName: userData.fullName,
          role: userData.role,
          bio: userData.bio,
          githubUrl: userData.githubUrl,
          linkedinUrl: userData.linkedinUrl,
          portfolioUrl: userData.portfolioUrl,
          location: userData.location,
          university: userData.university,
          experienceLevel: userData.experienceLevel,
          skills: userData.skills || [],
        }
      });
      createdUsers.push(user);
    }

    // Create sample hackathons
    const hackathons = [
      {
        organizerId: createdUsers[1].id, // organizer1
        title: 'AI Innovation Challenge 2025',
        description: 'Build the next generation of AI-powered applications. This hackathon focuses on practical AI solutions that can solve real-world problems. From natural language processing to computer vision, showcase your skills in artificial intelligence.',
        theme: 'Artificial Intelligence',
        mode: HackathonMode.NORMAL,
        status: HackathonStatus.PUBLISHED,
        startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        endDate: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000), // 9 days from now
        registrationDeadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
        submissionDeadline: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000), // 9 days from now
        maxTeamSize: 4,
        minTeamSize: 1,
        isOnline: true,
        prizePool: 10000,
        rules: 'Teams can have 1-4 members. All code must be written during the hackathon. Open source libraries are allowed.',
        judgingCriteria: {
          innovation: 25,
          technical_implementation: 25,
          user_experience: 25,
          presentation: 25,
        },
        tracks: ['Machine Learning', 'Natural Language Processing', 'Computer Vision', 'AI Ethics'],
        requiredSkills: ['Python', 'TensorFlow', 'PyTorch', 'Data Science'],
      },
      {
        organizerId: createdUsers[2].id, // organizer2
        title: 'Fintech Hiring Hackathon',
        description: 'Join our hiring hackathon and get hired by top fintech companies. Build innovative financial technology solutions while showcasing your skills to potential employers. This is your chance to land your dream job in fintech.',
        theme: 'Financial Technology',
        mode: HackathonMode.HIRING,
        status: HackathonStatus.PUBLISHED,
        startDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
        endDate: new Date(Date.now() + 16 * 24 * 60 * 60 * 1000), // 16 days from now
        registrationDeadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
        submissionDeadline: new Date(Date.now() + 16 * 24 * 60 * 60 * 1000), // 16 days from now
        maxTeamSize: 3,
        minTeamSize: 1,
        isOnline: false,
        location: 'New York, NY',
        prizePool: 15000,
        rules: 'Open to all skill levels. Focus on building practical fintech solutions. Mentorship available from industry experts.',
        judgingCriteria: {
          innovation: 20,
          technical_implementation: 30,
          business_viability: 25,
          presentation: 25,
        },
        tracks: ['Payments', 'Blockchain', 'Insurance Tech', 'Wealth Management'],
        requiredSkills: ['JavaScript', 'Node.js', 'React', 'Database Design'],
        companyProfile: 'We are a fast-growing fintech startup looking for talented developers to join our team.',
        jobRoles: ['Full Stack Developer', 'Backend Engineer', 'Frontend Developer', 'DevOps Engineer'],
      },
      {
        organizerId: createdUsers[1].id, // organizer1
        title: 'Sustainable Tech Challenge',
        description: 'Create technology solutions for a sustainable future. Focus on environmental challenges like climate change, renewable energy, and sustainable living. Make a positive impact on the world through code.',
        theme: 'Sustainability',
        mode: HackathonMode.NORMAL,
        status: HackathonStatus.ONGOING,
        startDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // Started 1 day ago
        endDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), // Ends in 1 day
        registrationDeadline: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
        submissionDeadline: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), // 1 day from now
        maxTeamSize: 5,
        minTeamSize: 2,
        isOnline: true,
        prizePool: 8000,
        rules: 'Teams must have 2-5 members. Focus on environmental sustainability. Use of green technologies encouraged.',
        judgingCriteria: {
          environmental_impact: 30,
          innovation: 25,
          technical_implementation: 25,
          scalability: 20,
        },
        tracks: ['Clean Energy', 'Carbon Footprint', 'Waste Management', 'Smart Cities'],
        requiredSkills: ['Any programming language', 'IoT', 'Data Analytics', 'Mobile Development'],
      },
    ];

    const createdHackathons = [];

    for (const hackathonData of hackathons) {
      const hackathon = await prisma.hackathon.create({
        data: hackathonData
      });
      createdHackathons.push(hackathon);
    }

    // Add judges to hackathons
    await prisma.judge.create({
      data: {
        hackathonId: createdHackathons[0].id,
        userId: createdUsers[3].id, // judge1
        expertiseAreas: ['AI/ML', 'Software Architecture']
      }
    });

    await prisma.judge.create({
      data: {
        hackathonId: createdHackathons[1].id,
        userId: createdUsers[4].id, // judge2
        expertiseAreas: ['Fintech', 'Backend Systems']
      }
    });

    // Add sample registrations and teams
    const team = await prisma.team.create({
      data: {
        hackathonId: createdHackathons[2].id, // Sustainable tech hackathon
        name: 'EcoTech Innovators',
        description: 'Building sustainable solutions for a better tomorrow',
        leaderId: createdUsers[5].id, // participant1 as leader
        inviteCode: 'ECO2025',
        track: 'Clean Energy'
      }
    });

    // Add team members
    const participant1 = createdUsers[5];
    await prisma.teamMember.create({
      data: {
        teamId: team.id,
        userId: participant1.id,
        email: participant1.email,
        name: participant1.fullName,
        role: 'leader',
        status: TeamMemberStatus.ACCEPTED
      }
    });

    const participant2 = createdUsers[6];
    await prisma.teamMember.create({
      data: {
        teamId: team.id,
        userId: participant2.id,
        email: participant2.email,
        name: participant2.fullName,
        role: 'developer',
        status: TeamMemberStatus.ACCEPTED
      }
    });

    // Add registrations
    await prisma.registration.create({
      data: {
        hackathonId: createdHackathons[2].id,
        userId: createdUsers[5].id,
        teamId: team.id,
        status: RegistrationStatus.APPROVED,
        motivation: 'Passionate about using technology to solve environmental problems'
      }
    });

    await prisma.registration.create({
      data: {
        hackathonId: createdHackathons[2].id,
        userId: createdUsers[6].id,
        teamId: team.id,
        status: RegistrationStatus.APPROVED,
        motivation: 'Want to make a positive impact on climate change through innovation'
      }
    });

    // Update hackathon participant counts
    await prisma.hackathon.update({
      where: { id: createdHackathons[0].id },
      data: { totalParticipants: 25, totalTeams: 8 }
    });

    await prisma.hackathon.update({
      where: { id: createdHackathons[1].id },
      data: { totalParticipants: 18, totalTeams: 6 }
    });

    await prisma.hackathon.update({
      where: { id: createdHackathons[2].id },
      data: { totalParticipants: 32, totalTeams: 12 }
    });

    console.log('Database seeded successfully!');
    console.log('Sample accounts created:');
    console.log('Admin: admin@startupgram.com / admin123');
    console.log('Organizer: organizer1@example.com / password123');
    console.log('Judge: judge1@example.com / password123');
    console.log('Participant: participant1@example.com / password123');

  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
};
