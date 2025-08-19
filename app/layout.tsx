import type React from "react"
import "./globals.css"
import type { Metadata } from "next"
import { Playfair_Display, Source_Sans_3 } from "next/font/google"
import { AuthProvider } from "@/components/auth/AuthProvider"
import { Navbar } from "@/components/ui/navbar"
import { BottomNav } from "@/components/ui/bottom-nav"
import { Toaster } from "@/components/ui/sonner"

export const metadata: Metadata = {
  title: "HackForge - Where Innovation Meets Opportunity",
  description: "Join developers, startups, and companies building the future. Participate in hackathons, showcase your skills, and advance your career.",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no",
}

const playfair = Playfair_Display({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-playfair",
})

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-source-sans",
})

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${playfair.variable} ${sourceSans.variable}`}>
      <body className="font-sans antialiased">
        <AuthProvider>
          <div className="min-h-screen bg-background">
            <Navbar />
            <main className="flex-1 pb-16 md:pb-0">{children}</main>
            <BottomNav />
            <Toaster />
          </div>
        </AuthProvider>
      </body>
    </html>
  )
}
