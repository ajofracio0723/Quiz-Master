"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Trophy, RotateCcw, Home, Star, Target, Award } from "lucide-react"
import { cn } from "@/lib/utils"
import { motion } from "framer-motion"

export default function ResultsPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [mounted, setMounted] = useState(false)

  // Get results from URL parameters
  const score = Number.parseInt(searchParams.get("score") || "0")
  const total = Number.parseInt(searchParams.get("total") || "0")
  const category = searchParams.get("category") || "Mixed Categories"
  const difficulty = searchParams.get("difficulty") || "Mixed"

  const percentage = total > 0 ? Math.round((score / total) * 100) : 0

  // Performance feedback based on percentage
  const getPerformanceData = (percentage: number) => {
    if (percentage >= 90) {
      return {
        title: "Outstanding!",
        message: "You're a trivia master! Exceptional knowledge across the board.",
        color: "text-yellow-600",
        bgColor: "bg-yellow-50",
        borderColor: "border-yellow-200",
        icon: Trophy,
      }
    } else if (percentage >= 80) {
      return {
        title: "Excellent!",
        message: "Great job! You really know your stuff.",
        color: "text-accent",
        bgColor: "bg-accent/10",
        borderColor: "border-accent/20",
        icon: Award,
      }
    } else if (percentage >= 70) {
      return {
        title: "Well Done!",
        message: "Good performance! You're on the right track.",
        color: "text-primary",
        bgColor: "bg-primary/10",
        borderColor: "border-primary/20",
        icon: Star,
      }
    } else if (percentage >= 50) {
      return {
        title: "Not Bad!",
        message: "Room for improvement, but you're getting there!",
        color: "text-blue-600",
        bgColor: "bg-blue-50",
        borderColor: "border-blue-200",
        icon: Target,
      }
    } else {
      return {
        title: "Keep Trying!",
        message: "Don't give up! Practice makes perfect.",
        color: "text-orange-600",
        bgColor: "bg-orange-50",
        borderColor: "border-orange-200",
        icon: Target,
      }
    }
  }

  const performance = getPerformanceData(percentage)
  const PerformanceIcon = performance.icon

  // Save score to local storage
  const saveScore = () => {
    if (typeof window !== "undefined") {
      const newScore = {
        score,
        total,
        percentage,
        category,
        difficulty,
        date: new Date().toISOString(),
      }

      const existingScores = JSON.parse(localStorage.getItem("quiz-high-scores") || "[]")
      const updatedScores = [...existingScores, newScore]
        .sort((a, b) => b.percentage - a.percentage) // Sort by percentage descending
        .slice(0, 10) // Keep only top 10 scores

      localStorage.setItem("quiz-high-scores", JSON.stringify(updatedScores))
    }
  }

  // Handle restart quiz
  const handleRestartQuiz = () => {
    router.push("/")
  }

  // Handle play again with same settings
  const handlePlayAgain = () => {
    const params = new URLSearchParams({
      category: getCategoryId(category),
      difficulty: difficulty.toLowerCase() === "mixed" ? "any" : difficulty.toLowerCase(),
      amount: total.toString(),
    })
    router.push(`/quiz?${params.toString()}`)
  }

  // Get category ID from name (reverse lookup)
  const getCategoryId = (categoryName: string) => {
    const categoryMap: { [key: string]: string } = {
      "Mixed Categories": "any",
      "General Knowledge": "9",
      "Entertainment: Books": "10",
      "Entertainment: Film": "11",
      "Entertainment: Music": "12",
      "Science & Nature": "17",
      "Science: Computers": "18",
      "Science: Mathematics": "19",
      Mythology: "20",
      Sports: "21",
      Geography: "22",
      History: "23",
    }
    return categoryMap[categoryName] || "any"
  }

  // Save score on mount
  useEffect(() => {
    setMounted(true)
    if (score > 0 || total > 0) {
      saveScore()
    }
  }, [])

  // Redirect if no valid results
  useEffect(() => {
    if (mounted && total === 0) {
      router.push("/")
    }
  }, [mounted, total])

  if (!mounted || total === 0) {
    return null
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-2xl space-y-6">
        {/* Main Results Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <Card className="bg-card border-border">
            <CardHeader className="text-center space-y-4">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, duration: 0.5, type: "spring", bounce: 0.4 }}
                className="flex justify-center"
              >
                <div className={cn("p-4 rounded-full", performance.bgColor, performance.borderColor, "border-2")}>
                  <PerformanceIcon className={cn("h-12 w-12", performance.color)} />
                </div>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                <CardTitle className="text-3xl font-bold text-foreground">{performance.title}</CardTitle>
                <CardDescription className="text-lg mt-2">{performance.message}</CardDescription>
              </motion.div>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Score Display */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="text-center space-y-2"
              >
                <div className="flex items-center justify-center gap-4">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.5, duration: 0.5, type: "spring" }}
                    className="text-6xl font-bold text-primary"
                  >
                    {percentage}%
                  </motion.div>
                </div>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  className="text-xl text-muted-foreground"
                >
                  {score} out of {total} questions correct
                </motion.p>
              </motion.div>

              {/* Quiz Details */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="flex flex-wrap justify-center gap-2"
              >
                {[
                  { text: category, variant: "secondary" as const },
                  { text: `${difficulty} Difficulty`, variant: "outline" as const },
                  { text: `${total} Questions`, variant: "outline" as const },
                ].map((badge, index) => (
                  <motion.div
                    key={badge.text}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.8 + index * 0.1 }}
                  >
                    <Badge variant={badge.variant} className="text-sm">
                      {badge.text}
                    </Badge>
                  </motion.div>
                ))}
              </motion.div>

              {/* Score Breakdown */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 }}
                className="grid grid-cols-3 gap-4 text-center"
              >
                {[
                  { value: score, label: "Correct", color: "text-accent" },
                  { value: total - score, label: "Incorrect", color: "text-destructive" },
                  { value: total, label: "Total", color: "text-primary" },
                ].map((item, index) => (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.0 + index * 0.1 }}
                    className="space-y-1"
                  >
                    <motion.p
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 1.1 + index * 0.1, type: "spring" }}
                      className={`text-2xl font-bold ${item.color}`}
                    >
                      {item.value}
                    </motion.p>
                    <p className="text-sm text-muted-foreground">{item.label}</p>
                  </motion.div>
                ))}
              </motion.div>

              {/* Action Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.3 }}
                className="flex flex-col sm:flex-row gap-3 pt-4"
              >
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="flex-1">
                  <Button onClick={handlePlayAgain} className="w-full bg-primary hover:bg-primary/90" size="lg">
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Play Again
                  </Button>
                </motion.div>
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="flex-1">
                  <Button onClick={handleRestartQuiz} variant="outline" className="w-full bg-transparent" size="lg">
                    <Home className="h-4 w-4 mr-2" />
                    New Quiz
                  </Button>
                </motion.div>
              </motion.div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Performance Tips Card */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.5 }}>
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-lg">Performance Tips</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm text-muted-foreground">
                {percentage >= 80 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.6 }}
                    className="space-y-2"
                  >
                    <p>• You're performing excellently! Try harder difficulty levels to challenge yourself further.</p>
                    <p>• Consider exploring different categories to broaden your knowledge base.</p>
                    <p>• Share your success with friends and challenge them to beat your score!</p>
                  </motion.div>
                ) : percentage >= 60 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.6 }}
                    className="space-y-2"
                  >
                    <p>• Good job! Focus on areas where you missed questions to improve.</p>
                    <p>• Try practicing with easier difficulty levels to build confidence.</p>
                    <p>• Take your time reading questions carefully before answering.</p>
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.6 }}
                    className="space-y-2"
                  >
                    <p>• Don't worry! Everyone starts somewhere. Keep practicing to improve.</p>
                    <p>• Try starting with easier categories and difficulty levels.</p>
                    <p>• Take breaks between quizzes to avoid mental fatigue.</p>
                  </motion.div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
