import type React from "react"
import "./globals.css"
import type { Metadata } from "next"
import { Playfair_Display, Source_Sans_3 } from "next/font/google"
import { AuthProvider } from "@/components/auth/AuthProvider"
import { Navbar } from "@/components/ui/navbar"
import { Toaster } from "@/components/ui/sonner"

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

export const metadata: Metadata = {
  title: "HackForge - Professional Hackathon Platform",
  description:
    "Where innovation meets opportunity. Join hackathons, build amazing projects, and connect with the tech community.",
    generator: 'v0.app'
}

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
            <main className="flex-1">{children}</main>
            <Toaster />
          </div>
        </AuthProvider>
      </body>
    </html>
  )
}
