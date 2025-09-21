import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertQuizSessionSchema, answerSubmissionSchema, quizStartSchema, type Question } from "@shared/schema";

// Utility functions for randomization
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function shuffleAnswers(question: Question): { question: Question; answerMapping: number[] } {
  const originalAnswers = [...question.answers];
  const shuffledAnswers = shuffleArray(originalAnswers);
  
  // Create mapping from shuffled index to original index
  const answerMapping = shuffledAnswers.map(shuffledAnswer => 
    originalAnswers.findIndex(original => original === shuffledAnswer)
  );
  
  // Update correct answer index based on shuffling
  const newCorrectAnswer = shuffledAnswers.findIndex(
    answer => answer === originalAnswers[question.correctAnswer]
  );
  
  return {
    question: { 
      ...question, 
      answers: shuffledAnswers, 
      correctAnswer: newCorrectAnswer 
    },
    answerMapping
  };
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Get quiz categories
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  // Get all quiz questions with optional category filtering and randomization
  app.get("/api/questions", async (req, res) => {
    try {
      const { category, randomize = "false", shuffleAnswers: shouldShuffleAnswers = "false" } = req.query;
      
      let questions = category && typeof category === 'string' 
        ? await storage.getQuestionsByCategory(category)
        : await storage.getQuestions();
      
      // Randomize question order if requested
      if (randomize === "true") {
        questions = shuffleArray(questions);
      }
      
      // Shuffle answers within each question if requested
      let answerMappings: number[][] = [];
      if (shouldShuffleAnswers === "true") {
        const shuffledResults = questions.map(q => shuffleAnswers(q));
        questions = shuffledResults.map(result => result.question);
        answerMappings = shuffledResults.map(result => result.answerMapping);
      }
      
      // Don't send correct answers or explanations to client
      const clientQuestions = questions.map(({ correctAnswer, explanation, ...q }) => q);
      
      res.json({ 
        questions: clientQuestions,
        answerMappings: shouldShuffleAnswers === "true" ? answerMappings : undefined 
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch questions" });
    }
  });

  // Start a new quiz session with backend-led randomization
  app.post("/api/quiz/start", async (req, res) => {
    try {
      const body = quizStartSchema.parse(req.body);
      const { 
        category, 
        randomize = false, 
        shuffleAnswers: shouldShuffleAnswers = false, 
        timeLimit 
      } = body;
      
      // Get questions based on category filter
      let questions = category 
        ? await storage.getQuestionsByCategory(category)
        : await storage.getQuestions();
      
      // Randomize question order if requested
      if (randomize) {
        questions = shuffleArray(questions);
      }
      
      // Shuffle answers within each question if requested and create mappings
      let answerMappings: number[][] = [];
      if (shouldShuffleAnswers) {
        const shuffledResults = questions.map(q => shuffleAnswers(q));
        questions = shuffledResults.map(result => result.question);
        answerMappings = shuffledResults.map(result => result.answerMapping);
      } else {
        // Create identity mappings when no shuffling
        answerMappings = questions.map(q => q.answers.map((_, index) => index));
      }
      
      // Create session with question order and answer mappings
      const questionOrder = questions.map(q => q.id);
      const session = await storage.createQuizSession({
        score: 0,
        totalQuestions: questions.length,
        userAnswers: new Array(questions.length).fill(-1),
        completed: 0,
        questionOrder,
        answerMappings,
        category: category || null,
        timeLimit: timeLimit || null,
        timeStarted: Date.now()
      });

      // Return questions without correct answers and explanations
      const clientQuestions = questions.map(({ correctAnswer, explanation, ...q }) => q);
      
      res.json({ 
        sessionId: session.id, 
        totalQuestions: session.totalQuestions,
        questions: clientQuestions
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to start quiz session" });
    }
  });

  // Submit an answer
  app.post("/api/quiz/answer", async (req, res) => {
    try {
      const submission = answerSubmissionSchema.parse(req.body);
      const session = await storage.getQuizSession(submission.sessionId);
      
      if (!session) {
        return res.status(404).json({ message: "Quiz session not found" });
      }

      if (session.completed) {
        return res.status(400).json({ message: "Quiz already completed" });
      }

      // Use session's question order to get the correct question
      const questionId = session.questionOrder[submission.questionIndex];
      const question = await storage.getQuestionById(questionId);
      
      if (!question) {
        return res.status(400).json({ message: "Invalid question index" });
      }

      // Use session's answer mapping to validate the answer correctly
      const answerMapping = session.answerMappings[submission.questionIndex];
      
      // Bounds checking for answer index
      if (submission.answerIndex < 0 || submission.answerIndex >= answerMapping.length) {
        return res.status(400).json({ message: "Invalid answer index" });
      }
      
      const originalAnswerIndex = answerMapping[submission.answerIndex];
      const isCorrect = originalAnswerIndex === question.correctAnswer;
      
      // Update user answers
      const newUserAnswers = [...session.userAnswers];
      newUserAnswers[submission.questionIndex] = submission.answerIndex;
      
      // Calculate new score using session data
      let newScore = 0;
      for (let i = 0; i < newUserAnswers.length; i++) {
        const userAnswer = newUserAnswers[i];
        if (userAnswer >= 0) {
          const qId = session.questionOrder[i];
          const q = await storage.getQuestionById(qId);
          const mapping = session.answerMappings[i];
          const originalAnswer = mapping[userAnswer];
          if (q && originalAnswer === q.correctAnswer) {
            newScore++;
          }
        }
      }

      await storage.updateQuizSession(submission.sessionId, {
        userAnswers: newUserAnswers,
        score: newScore
      });

      // Map correct answer back to shuffled position for UI highlighting
      const correctAnswerInShuffled = answerMapping.findIndex(orig => orig === question.correctAnswer);

      res.json({
        correct: isCorrect,
        correctAnswer: correctAnswerInShuffled,
        correctAnswerText: question.answers[question.correctAnswer],
        currentScore: newScore
      });
    } catch (error) {
      res.status(400).json({ message: "Invalid submission" });
    }
  });

  // Complete quiz and get final results
  app.post("/api/quiz/complete", async (req, res) => {
    try {
      const { sessionId } = req.body;
      
      if (!sessionId) {
        return res.status(400).json({ message: "Session ID required" });
      }

      const session = await storage.getQuizSession(sessionId);
      
      if (!session) {
        return res.status(404).json({ message: "Quiz session not found" });
      }

      const updatedSession = await storage.updateQuizSession(sessionId, {
        completed: 1
      });

      // Use session's question order to get the correct questions and results
      const results = await Promise.all(session.questionOrder.map(async (questionId, index) => {
        const question = await storage.getQuestionById(questionId);
        if (!question) return null;
        
        const userAnswer = session.userAnswers[index];
        const answerMapping = session.answerMappings[index];
        
        // Convert user answer back to original index for validation
        const originalUserAnswer = userAnswer >= 0 ? answerMapping[userAnswer] : -1;
        const isCorrect = originalUserAnswer === question.correctAnswer;
        
        // Map the correct answer to the shuffled position for display
        const correctAnswerInShuffled = answerMapping.findIndex(orig => orig === question.correctAnswer);
        
        return {
          question: question.question,
          answers: question.answers, // These are already in shuffled order from session
          correctAnswer: correctAnswerInShuffled,
          userAnswer: userAnswer,
          isCorrect,
          explanation: question.explanation || "Sem explicação disponível."
        };
      }));

      // Filter out any null results
      const validResults = results.filter(r => r !== null);

      res.json({
        score: session.score,
        totalQuestions: session.totalQuestions,
        percentage: Math.round((session.score / session.totalQuestions) * 100),
        results: validResults
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to complete quiz" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
