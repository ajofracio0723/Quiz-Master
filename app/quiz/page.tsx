"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"

interface Question {
  category: string
  type: string
  difficulty: string
  question: string
  correct_answer: string
  incorrect_answers: string[]
}

interface ShuffledQuestion extends Question {
  shuffled_answers: string[]
  correct_index: number
}

export default function QuizPage() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [questions, setQuestions] = useState<ShuffledQuestion[]>([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [score, setScore] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Get quiz parameters from URL
  const category = searchParams.get("category") || "any"
  const difficulty = searchParams.get("difficulty") || "any"
  const amount = searchParams.get("amount") || "10"

  // Shuffle answers and track correct answer position
  const shuffleAnswers = (question: Question): ShuffledQuestion => {
    const allAnswers = [...question.incorrect_answers, question.correct_answer]
    const shuffled = [...allAnswers].sort(() => Math.random() - 0.5)
    const correctIndex = shuffled.indexOf(question.correct_answer)

    return {
      ...question,
      shuffled_answers: shuffled,
      correct_index: correctIndex,
    }
  }

  // Fetch questions from proxy API
  const fetchQuestions = async () => {
    try {
      setLoading(true)
      setError(null)

      let url = `/api/trivia?amount=${amount}`

      if (category !== "any") {
        url += `&category=${category}`
      }

      if (difficulty !== "any") {
        url += `&difficulty=${difficulty}`
      }

      const response = await fetch(url, { cache: "no-store" })
      const data = await response.json()

      if (!response.ok || data.response_code !== 0) {
        throw new Error(data.error || "Failed to fetch questions. Please try again.")
      }

      // Decode HTML entities and shuffle answers
      const processedQuestions = data.results.map((q: Question) => {
        const decodedQuestion = {
          ...q,
          question: decodeHtmlEntities(q.question),
          correct_answer: decodeHtmlEntities(q.correct_answer),
          incorrect_answers: q.incorrect_answers.map(decodeHtmlEntities),
        }
        return shuffleAnswers(decodedQuestion)
      })

      setQuestions(processedQuestions)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  // Decode HTML entities
  const decodeHtmlEntities = (text: string) => {
    const textarea = document.createElement("textarea")
    textarea.innerHTML = text
    return textarea.value
  }

  // Handle answer selection
  const handleAnswerSelect = (answerIndex: number) => {
    if (selectedAnswer !== null) return // Prevent multiple selections

    setSelectedAnswer(answerIndex)
    setShowResult(true)

    // Check if answer is correct
    if (answerIndex === questions[currentQuestionIndex].correct_index) {
      setScore(score + 1)
    }
  }

  // Move to next question
  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
      setSelectedAnswer(null)
      setShowResult(false)
    } else {
      // Quiz completed, go to results
      const params = new URLSearchParams({
        score: score.toString(),
        total: questions.length.toString(),
        category: getCategoryName(category),
        difficulty: difficulty === "any" ? "Mixed" : difficulty.charAt(0).toUpperCase() + difficulty.slice(1),
      })
      router.push(`/results?${params.toString()}`)
    }
  }

  // Get category name for display
  const getCategoryName = (categoryId: string) => {
    const categories: { [key: string]: string } = {
      any: "Mixed Categories",
      "9": "General Knowledge",
      "10": "Entertainment: Books",
      "11": "Entertainment: Film",
      "12": "Entertainment: Music",
      "17": "Science & Nature",
      "18": "Science: Computers",
      "19": "Science: Mathematics",
      "20": "Mythology",
      "21": "Sports",
      "22": "Geography",
      "23": "History",
    }
    return categories[categoryId] || "Mixed Categories"
  }

  // Fetch questions on component mount
  useEffect(() => {
    fetchQuestions()
  }, [])

  // Auto-advance to next question after showing result
  useEffect(() => {
    if (showResult) {
      const timer = setTimeout(() => {
        handleNextQuestion()
      }, 2000) // 2 second delay

      return () => clearTimeout(timer)
    }
  }, [showResult])

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="w-full max-w-md">
            <CardContent className="flex flex-col items-center justify-center p-8 space-y-4">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
              >
                <Loader2 className="h-8 w-8 text-primary" />
              </motion.div>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-lg font-medium"
              >
                Loading your quiz...
              </motion.p>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="text-sm text-muted-foreground text-center"
              >
                Fetching {amount} questions from the trivia database
              </motion.p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <Card className="w-full max-w-md">
            <CardContent className="flex flex-col items-center justify-center p-8 space-y-4">
              <p className="text-lg font-medium text-destructive">Error Loading Quiz</p>
              <p className="text-sm text-muted-foreground text-center">{error}</p>
              <div className="flex gap-2">
                <Button onClick={() => router.push("/")} variant="outline">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Home
                </Button>
                <Button onClick={fetchQuestions}>Try Again</Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    )
  }

  if (questions.length === 0) return null

  const currentQuestion = questions[currentQuestionIndex]
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header with progress */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex items-center justify-between"
        >
          <Button onClick={() => router.push("/")} variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Exit Quiz
          </Button>
          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              Question {currentQuestionIndex + 1} of {questions.length}
            </p>
            <p className="text-xs text-muted-foreground">
              Score: {score}/{currentQuestionIndex + (showResult ? 1 : 0)}
            </p>
          </div>
        </motion.div>

        {/* Progress Bar */}
        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Progress value={progress} className="w-full" />
        </motion.div>

        {/* Question Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestionIndex}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
          >
            <Card className="bg-card border-border">
              <CardHeader>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  className="flex items-center justify-between"
                >
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">{getCategoryName(currentQuestion.category)}</p>
                    <p className="text-xs text-muted-foreground capitalize">{currentQuestion.difficulty} Difficulty</p>
                  </div>
                </motion.div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Question */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                  <h2 className="text-xl font-semibold leading-relaxed text-foreground">{currentQuestion.question}</h2>
                </motion.div>

                {/* Answer Options */}
                <div className="grid gap-3">
                  {currentQuestion.shuffled_answers.map((answer, index) => {
                    const isSelected = selectedAnswer === index
                    const isCorrect = index === currentQuestion.correct_index
                    const isIncorrect = isSelected && !isCorrect

                    return (
                      <motion.button
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 + index * 0.1 }}
                        whileHover={{ scale: selectedAnswer === null ? 1.02 : 1 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleAnswerSelect(index)}
                        disabled={selectedAnswer !== null}
                        className={cn(
                          "p-4 text-left rounded-lg border-2 transition-all duration-200 hover:border-primary/50",
                          "disabled:cursor-not-allowed",
                          {
                            "border-border bg-muted/30": selectedAnswer === null,
                            "border-primary bg-primary/10": isSelected && !showResult,
                            "border-accent bg-accent/20 text-accent-foreground": showResult && isCorrect,
                            "border-destructive bg-destructive/20 text-destructive": showResult && isIncorrect,
                            "border-border bg-muted/10": showResult && !isSelected && !isCorrect,
                          },
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <motion.div
                            animate={showResult && isCorrect ? { scale: [1, 1.2, 1] } : {}}
                            transition={{ duration: 0.3 }}
                            className={cn(
                              "flex items-center justify-center w-8 h-8 rounded-full border-2 text-sm font-medium",
                              {
                                "border-border text-muted-foreground": selectedAnswer === null,
                                "border-primary text-primary": isSelected && !showResult,
                                "border-accent bg-accent text-accent-foreground": showResult && isCorrect,
                                "border-destructive bg-destructive text-destructive-foreground":
                                  showResult && isIncorrect,
                                "border-muted-foreground text-muted-foreground":
                                  showResult && !isSelected && !isCorrect,
                              },
                            )}
                          >
                            {String.fromCharCode(65 + index)} {/* A, B, C, D */}
                          </motion.div>
                          <span className="flex-1">{answer}</span>
                        </div>
                      </motion.button>
                    )
                  })}
                </div>

                {/* Next Button (shown after answer selection) */}
                <AnimatePresence>
                  {showResult && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.3 }}
                      className="flex justify-between items-center pt-4"
                    >
                      <div className="text-sm">
                        {selectedAnswer === currentQuestion.correct_index ? (
                          <motion.span
                            initial={{ scale: 0.8 }}
                            animate={{ scale: 1 }}
                            className="text-accent font-medium"
                          >
                            Correct!
                          </motion.span>
                        ) : (
                          <motion.span
                            initial={{ scale: 0.8 }}
                            animate={{ scale: 1 }}
                            className="text-destructive font-medium"
                          >
                            Incorrect. The answer was: {currentQuestion.correct_answer}
                          </motion.span>
                        )}
                      </div>
                      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        <Button onClick={handleNextQuestion} className="bg-primary hover:bg-primary/90">
                          {currentQuestionIndex < questions.length - 1 ? (
                            <>
                              Next Question
                              <ArrowRight className="h-4 w-4 ml-2" />
                            </>
                          ) : (
                            "View Results"
                          )}
                        </Button>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
