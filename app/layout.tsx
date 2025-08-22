import type React from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Montserrat } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { ModeToggle } from "@/components/mode-toggle"

const montserrat = Montserrat({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-montserrat",
  weight: ["400", "600", "700", "900"], // Including Black (900) for headings
})

export const metadata: Metadata = {
  title: "Quiz Master - Test Your Knowledge",
  description: "Challenge yourself with trivia questions from around the world",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <style>{`
html {
  font-family: ${GeistSans.style.fontFamily};
  --font-sans: ${GeistSans.variable};
  --font-mono: ${GeistMono.variable};
  --font-montserrat: ${montserrat.variable};
}
        `}</style>
      </head>
      <body className={`${montserrat.variable} antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <div className="fixed inset-0 -z-10 bg-gradient-to-br from-background via-background to-background" />
          <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(600px_300px_at_0%_0%,_rgba(34,197,94,0.12),_transparent_60%),radial-gradient(600px_300px_at_100%_0%,_rgba(190,242,100,0.10),_transparent_60%),radial-gradient(600px_300px_at_0%_100%,_rgba(132,204,22,0.10),_transparent_60%),radial-gradient(600px_300px_at_100%_100%,_rgba(34,197,94,0.12),_transparent_60%)]" />
          <header className="sticky top-0 z-20 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
            <div className="mx-auto max-w-5xl px-4 h-14 flex items-center justify-between">
              <Link href="/" className="flex items-center gap-2 font-semibold">
                <span className="text-primary">Quiz</span>
                <span>Master</span>
              </Link>
              <div className="flex items-center gap-2">
                <ModeToggle />
              </div>
            </div>
          </header>
          <main className="min-h-[calc(100vh-3.5rem)]">{children}</main>
        </ThemeProvider>
      </body>
    </html>
  )
}
