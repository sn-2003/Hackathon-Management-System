'use client';

import Link from 'next/link';
import { useAuth } from '@/components/auth/AuthProvider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Trophy,
  Users,
  Calendar,
  Award,
  ArrowRight,
  Code,
  Briefcase,
  Target,
  Star,
  Clock,
  MapPin,
} from 'lucide-react';
import { useEffect, useState } from 'react';

interface FeaturedHackathon {
  id: number;
  title: string;
  description: string;
  mode: 'normal' | 'hiring';
  start_date: string;
  end_date: string;
  registration_deadline: string;
  prize_pool?: number;
  total_participants: number;
  is_online: boolean;
  location?: string;
  organizer: {
    full_name: string;
  };
}

export default function Home() {
  const { user } = useAuth();
  const [featuredHackathons, setFeaturedHackathons] = useState<FeaturedHackathon[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeaturedHackathons();
  }, []);

  const fetchFeaturedHackathons = async () => {
    try {
      const response = await fetch('/api/hackathons?featured=true&limit=3');
      const data = await response.json();
      if (data.success) {
        setFeaturedHackathons(data.data);
      }
    } catch (error) {
      console.error('Error fetching featured hackathons:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getDashboardLink = (role: string) => {
    switch (role) {
      case 'organizer': return '/organizer';
      case 'judge': return '/judge';
      case 'participant': return '/participant';
      case 'admin': return '/admin';
      default: return '/hackathons';
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="py-12 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="mb-6 inline-flex items-center space-x-2 bg-blue-50 border border-blue-200 rounded-full px-4 py-2">
            <Trophy className="h-4 w-4 text-blue-600" />
            <span className="text-blue-700 font-medium text-sm">Welcome to HackForge</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight mobile-text-lg">
            Where Innovation Meets{' '}
            <span className="text-blue-600">
              Opportunity
            </span>
          </h1>

          <p className="text-base sm:text-lg text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed mobile-text-base">
            Join developers, startups, and companies building the future.
            Participate in hackathons, showcase your skills, and advance your career.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            {user ? (
              <Button size="lg" asChild className="bg-blue-600 hover:bg-blue-700 touch-target w-full sm:w-auto">
                <Link href={getDashboardLink(user.role)}>
                  Go to Dashboard
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            ) : (
              <>
                <Button size="lg" asChild className="bg-blue-600 hover:bg-blue-700 touch-target w-full sm:w-auto">
                  <Link href="/auth/register">
                    Get started
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="border-gray-300 text-gray-700 hover:bg-gray-50 touch-target w-full sm:w-auto">
                  <Link href="/hackathons">
                    Browse hackathons
                  </Link>
                </Button>
              </>
            )}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8 mt-12 sm:mt-20 pt-8 sm:pt-16 border-t border-gray-200">
            <div className="text-center">
              <div className="text-xl sm:text-2xl font-semibold text-gray-900">500+</div>
              <div className="text-xs sm:text-sm text-gray-600 mt-1 mobile-text-base">Active Hackathons</div>
            </div>
            <div className="text-center">
              <div className="text-xl sm:text-2xl font-semibold text-gray-900">10k+</div>
              <div className="text-xs sm:text-sm text-gray-600 mt-1 mobile-text-base">Developers</div>
            </div>
            <div className="text-center">
              <div className="text-xl sm:text-2xl font-semibold text-gray-900">200+</div>
              <div className="text-xs sm:text-sm text-gray-600 mt-1 mobile-text-base">Companies</div>
            </div>
            <div className="text-center">
              <div className="text-xl sm:text-2xl font-semibold text-gray-900">$2M+</div>
              <div className="text-xs sm:text-sm text-gray-600 mt-1 mobile-text-base">Prizes Awarded</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 sm:py-20 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl font-semibold text-gray-900 mb-4 mobile-text-lg">
              Two Ways to Participate
            </h2>
            <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto mobile-text-base">
              Choose your path: compete for innovation or showcase skills for career opportunities.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-16">
            <Card className="p-6 hover:shadow-md transition-shadow bg-white border border-gray-200">
              <CardHeader className="pb-4">
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center mb-3">
                  <Code className="h-5 w-5 text-white" />
                </div>
                <CardTitle className="text-xl font-semibold">Innovation Hackathons</CardTitle>
                <CardDescription className="text-gray-600">
                  Build solutions and compete for prizes
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  <li className="flex items-center space-x-3">
                    <Target className="h-4 w-4 text-blue-600" />
                    <span className="text-sm text-gray-700">Theme-based challenges</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <Award className="h-4 w-4 text-blue-600" />
                    <span className="text-sm text-gray-700">Cash prizes & recognition</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <Users className="h-4 w-4 text-blue-600" />
                    <span className="text-sm text-gray-700">Team collaboration</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <Star className="h-4 w-4 text-blue-600" />
                    <span className="text-sm text-gray-700">Expert mentorship</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="p-6 hover:shadow-md transition-shadow bg-white border border-gray-200">
              <CardHeader className="pb-4">
                <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center mb-3">
                  <Briefcase className="h-5 w-5 text-white" />
                </div>
                <CardTitle className="text-xl font-semibold">Hiring Hackathons</CardTitle>
                <CardDescription className="text-gray-600">
                  Showcase skills and get hired by companies
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  <li className="flex items-center space-x-3">
                    <Briefcase className="h-4 w-4 text-green-600" />
                    <span className="text-sm text-gray-700">Direct recruitment</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <Users className="h-4 w-4 text-green-600" />
                    <span className="text-sm text-gray-700">Company interactions</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <Target className="h-4 w-4 text-green-600" />
                    <span className="text-sm text-gray-700">Skill-based matching</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <Star className="h-4 w-4 text-green-600" />
                    <span className="text-sm text-gray-700">Career opportunities</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Featured Hackathons */}
      <section className="py-12 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl font-semibold text-gray-900 mb-4 mobile-text-lg">
              Featured Hackathons
            </h2>
            <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto mobile-text-base">
              Join these exciting competitions and showcase your skills
            </p>
          </div>

          {loading ? (
            <div className="grid md:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="animate-pulse">
                  <CardHeader>
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </CardHeader>
                  <CardContent>
                    <div className="h-20 bg-gray-200 rounded mb-4"></div>
                    <div className="space-y-2">
                      <div className="h-3 bg-gray-200 rounded"></div>
                      <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 mb-8 sm:mb-12">
              {featuredHackathons.map((hackathon) => (
                <Card key={hackathon.id} className="hover:shadow-md transition-shadow bg-white border border-gray-200">
                  <CardHeader>
                    <div className="flex justify-between items-start mb-2">
                      <Badge variant={hackathon.mode === 'hiring' ? 'default' : 'secondary'} className="text-xs">
                        {hackathon.mode === 'hiring' ? 'Hiring' : 'Innovation'}
                      </Badge>
                      {hackathon.prize_pool && (
                        <div className="text-sm font-medium text-green-600">
                          ${hackathon.prize_pool.toLocaleString()}
                        </div>
                      )}
                    </div>
                    <CardTitle className="text-lg font-semibold">{hackathon.title}</CardTitle>
                    <CardDescription className="text-sm text-gray-600">
                      By {hackathon.organizer.full_name}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 mb-4 line-clamp-3 text-sm">
                      {hackathon.description}
                    </p>

                    <div className="space-y-2 text-xs text-gray-500 mb-4">
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-4 w-4" />
                        <span>{formatDate(hackathon.start_date)} - {formatDate(hackathon.end_date)}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Clock className="h-4 w-4" />
                        <span>Register by {formatDate(hackathon.registration_deadline)}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        {hackathon.is_online ? <Users className="h-4 w-4" /> : <MapPin className="h-4 w-4" />}
                        <span>{hackathon.is_online ? 'Online' : hackathon.location}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Users className="h-4 w-4" />
                        <span>{hackathon.total_participants} participants</span>
                      </div>
                    </div>

                    <Button asChild className="w-full bg-blue-600 hover:bg-blue-700">
                      <Link href={`/hackathons/${hackathon.id}`}>
                        View details
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          <div className="text-center">
            <Button size="lg" variant="outline" asChild className="border-gray-300 text-gray-700 hover:bg-gray-50">
              <Link href="/hackathons">
                View all hackathons
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 sm:py-20 bg-gray-900">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-semibold text-white mb-6 mobile-text-lg">
            Ready to Get Started?
          </h2>
          <p className="text-base sm:text-lg text-gray-300 mb-8 mobile-text-base">
            Join thousands of developers and companies building the future together.
          </p>

          {!user && (
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild className="bg-blue-600 hover:bg-blue-700 touch-target w-full sm:w-auto">
                <Link href="/auth/register?role=participant">
                  Join as participant
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="border-gray-600 text-gray-300 hover:bg-gray-800 touch-target w-full sm:w-auto" asChild>
                <Link href="/auth/register?role=organizer">
                  Organize hackathons
                </Link>
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
