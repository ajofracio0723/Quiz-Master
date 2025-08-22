import { NextResponse } from "next/server"

type TriviaQuestion = {
  category: string
  type: string
  difficulty: string
  question: string
  correct_answer: string
  incorrect_answers: string[]
}

type CacheEntry = { expiresAt: number; data: any }
const memoryCache = new Map<string, CacheEntry>()
const CACHE_TTL_MS = 60_000

const sampleQuestions: TriviaQuestion[] = [
  {
    category: "General Knowledge",
    type: "multiple",
    difficulty: "easy",
    question: "What is the capital of France?",
    correct_answer: "Paris",
    incorrect_answers: ["Lyon", "Marseille", "Nice"],
  },
  {
    category: "Science: Computers",
    type: "multiple",
    difficulty: "easy",
    question: "What does CPU stand for?",
    correct_answer: "Central Processing Unit",
    incorrect_answers: ["Computer Personal Unit", "Central Process Unit", "Central Processor Utility"],
  },
  {
    category: "Entertainment: Film",
    type: "multiple",
    difficulty: "medium",
    question: "Who directed the movie 'Inception'?",
    correct_answer: "Christopher Nolan",
    incorrect_answers: ["Steven Spielberg", "James Cameron", "Ridley Scott"],
  },
  {
    category: "Science: Mathematics",
    type: "multiple",
    difficulty: "medium",
    question: "What is the derivative of sin(x)?",
    correct_answer: "cos(x)",
    incorrect_answers: ["-sin(x)", "-cos(x)", "tan(x)"],
  },
  {
    category: "History",
    type: "multiple",
    difficulty: "easy",
    question: "Who was the first President of the United States?",
    correct_answer: "George Washington",
    incorrect_answers: ["Thomas Jefferson", "John Adams", "James Madison"],
  },
  {
    category: "Geography",
    type: "multiple",
    difficulty: "hard",
    question: "Which is the longest river in the world?",
    correct_answer: "Nile",
    incorrect_answers: ["Amazon", "Yangtze", "Mississippi"],
  },
  {
    category: "Sports",
    type: "multiple",
    difficulty: "easy",
    question: "How many players are on a soccer team on the field?",
    correct_answer: "11",
    incorrect_answers: ["10", "12", "9"],
  },
  {
    category: "Science & Nature",
    type: "multiple",
    difficulty: "medium",
    question: "What gas do plants absorb from the atmosphere?",
    correct_answer: "Carbon Dioxide",
    incorrect_answers: ["Oxygen", "Nitrogen", "Hydrogen"],
  },
]

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const amountParam = searchParams.get("amount") || "10"
    const category = searchParams.get("category") || "any"
    const difficulty = searchParams.get("difficulty") || "any"
    const amount = Math.max(1, Math.min(20, Number.parseInt(amountParam)))

    const cacheKey = `${amount}-${category}-${difficulty}`
    const cached = memoryCache.get(cacheKey)
    const now = Date.now()
    if (cached && cached.expiresAt > now) {
      return NextResponse.json(cached.data, { status: 200, headers: { "x-cache": "HIT" } })
    }

    const apiUrl = new URL("https://opentdb.com/api.php")
    apiUrl.searchParams.set("amount", String(amount))
    apiUrl.searchParams.set("type", "multiple")
    if (category !== "any") apiUrl.searchParams.set("category", category)
    if (difficulty !== "any") apiUrl.searchParams.set("difficulty", difficulty)

    let lastError: any = null
    for (let attempt = 0; attempt < 3; attempt++) {
      const res = await fetch(apiUrl.toString(), { cache: "no-store" })
      if (res.ok) {
        const data = await res.json()
        memoryCache.set(cacheKey, { expiresAt: now + CACHE_TTL_MS, data })
        return NextResponse.json(data, { status: 200, headers: { "x-cache": "MISS" } })
      }
      lastError = res
      if (res.status === 429 || res.status >= 500) {
        await sleep(250 * (attempt + 1))
        continue
      } else {
        return NextResponse.json(
          { error: `Upstream error: ${res.status} ${res.statusText}` },
          { status: 502 },
        )
      }
    }

    // Fallback to local sample questions when rate limited or upstream keeps failing
    const filtered = sampleQuestions.filter((q) => {
      const matchDifficulty = difficulty === "any" || q.difficulty.toLowerCase() === difficulty.toLowerCase()
      const matchCategory = category === "any" || q.category.toLowerCase().includes("") // allow any
      return matchDifficulty && matchCategory
    })
    const results = shuffle(filtered).slice(0, amount)
    const fallback = { response_code: 0, results }
    memoryCache.set(cacheKey, { expiresAt: now + CACHE_TTL_MS, data: fallback })
    return NextResponse.json(fallback, { status: 200, headers: { "x-fallback": "1" } })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown server error" },
      { status: 500 },
    )
  }
}


