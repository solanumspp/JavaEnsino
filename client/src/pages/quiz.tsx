import { useState } from "react";
import WelcomeScreen from "@/components/quiz/welcome-screen";
import QuizScreen from "@/components/quiz/quiz-screen";
import ResultsScreen from "@/components/quiz/results-screen";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";

type QuizState = 'welcome' | 'quiz' | 'results';

interface Question {
  id: string;
  question: string;
  answers: string[];
  category?: string;
}

interface QuestionsResponse {
  questions: Question[];
  answerMappings?: number[][];
}

interface QuizSession {
  sessionId: string;
  totalQuestions: number;
}

interface AnswerResponse {
  correct: boolean;
  correctAnswer: number;
  correctAnswerText: string;
  currentScore: number;
}

interface QuizResults {
  score: number;
  totalQuestions: number;
  percentage: number;
  results: Array<{
    question: string;
    answers: string[];
    correctAnswer: number;
    userAnswer: number;
    isCorrect: boolean;
  }>;
}

export default function Quiz() {
  const [currentState, setCurrentState] = useState<QuizState>('welcome');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [sessionId, setSessionId] = useState<string>('');
  const [userAnswers, setUserAnswers] = useState<number[]>([]);
  const [currentScore, setCurrentScore] = useState(0);
  const [quizResults, setQuizResults] = useState<QuizResults | null>(null);
  const [answeredQuestions, setAnsweredQuestions] = useState<Set<number>>(new Set());
  const [quizTimeLimit, setQuizTimeLimit] = useState<number | null>(null);
  const [isTimerPaused, setIsTimerPaused] = useState(false);
  const [quizCategory, setQuizCategory] = useState<string>('');
  const [randomizeQuestions, setRandomizeQuestions] = useState(false);
  const [shuffleAnswers, setShuffleAnswers] = useState(false);

  // Questions now come from the quiz start response
  const [questions, setQuestions] = useState<Question[]>([]);

  // Start quiz mutation with backend-led randomization
  const startQuizMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest('POST', '/api/quiz/start', {
        category: quizCategory || undefined,
        randomize: randomizeQuestions,
        shuffleAnswers: shuffleAnswers,
        timeLimit: quizTimeLimit || undefined
      });
      return res.json() as Promise<{ sessionId: string; totalQuestions: number; questions: Question[] }>;
    },
    onSuccess: (data) => {
      setSessionId(data.sessionId);
      setQuestions(data.questions);
      setUserAnswers(new Array(data.totalQuestions).fill(-1));
      setCurrentQuestionIndex(0);
      setCurrentScore(0);
      setAnsweredQuestions(new Set());
      setCurrentState('quiz');
    }
  });

  // Submit answer mutation
  const submitAnswerMutation = useMutation({
    mutationFn: async ({ questionIndex, answerIndex }: { questionIndex: number; answerIndex: number }) => {
      const res = await apiRequest('POST', '/api/quiz/answer', {
        sessionId,
        questionIndex,
        answerIndex
      });
      return res.json() as Promise<AnswerResponse>;
    },
    onSuccess: (data, variables) => {
      const newUserAnswers = [...userAnswers];
      newUserAnswers[variables.questionIndex] = variables.answerIndex;
      setUserAnswers(newUserAnswers);
      setCurrentScore(data.currentScore);
      setAnsweredQuestions(prev => new Set(prev).add(variables.questionIndex));
    }
  });

  // Complete quiz mutation
  const completeQuizMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest('POST', '/api/quiz/complete', { sessionId });
      return res.json() as Promise<QuizResults>;
    },
    onSuccess: (data) => {
      setQuizResults(data);
      setCurrentState('results');
    }
  });

  const handleStartQuiz = (timeLimit?: number, category?: string, randomize?: boolean, shuffleAnswerOptions?: boolean) => {
    setQuizTimeLimit(timeLimit || null);
    setQuizCategory(category || '');
    setRandomizeQuestions(randomize || false);
    setShuffleAnswers(shuffleAnswerOptions || false);
    startQuizMutation.mutate();
  };
  
  const handleTimeUp = () => {
    if (currentState === 'quiz') {
      setIsTimerPaused(true);
      completeQuizMutation.mutate();
    }
  };

  const handleAnswerSelect = (answerIndex: number) => {
    if (answeredQuestions.has(currentQuestionIndex)) return;
    
    submitAnswerMutation.mutate({
      questionIndex: currentQuestionIndex,
      answerIndex
    });
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleFinishQuiz = () => {
    completeQuizMutation.mutate();
  };

  const handleRetakeQuiz = () => {
    setCurrentState('welcome');
    setCurrentQuestionIndex(0);
    setSessionId('');
    setUserAnswers([]);
    setCurrentScore(0);
    setQuizResults(null);
    setAnsweredQuestions(new Set());
    setQuizTimeLimit(null);
    setIsTimerPaused(false);
    setQuizCategory('');
    setRandomizeQuestions(false);
    setShuffleAnswers(false);
    queryClient.invalidateQueries({ queryKey: ['/api/questions'] });
    queryClient.invalidateQueries({ queryKey: ['/api/categories'] });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <header className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
              <i className="fas fa-code text-primary-foreground text-xl"></i>
            </div>
            <h1 className="text-3xl font-bold text-foreground">Quiz POO</h1>
          </div>
          <p className="text-muted-foreground text-lg">Teste seus conhecimentos em Programação Orientada a Objetos</p>
        </header>

        {/* Quiz Content */}
        {currentState === 'welcome' && (
          <WelcomeScreen 
            onStartQuiz={handleStartQuiz}
            isLoading={startQuizMutation.isPending}
            totalQuestions={3}
          />
        )}

        {currentState === 'quiz' && questions.length > 0 && (
          <QuizScreen
            question={questions[currentQuestionIndex]}
            currentQuestionIndex={currentQuestionIndex}
            totalQuestions={questions.length}
            onAnswerSelect={handleAnswerSelect}
            onNextQuestion={handleNextQuestion}
            onPreviousQuestion={handlePreviousQuestion}
            onFinishQuiz={handleFinishQuiz}
            isAnswerSubmitting={submitAnswerMutation.isPending}
            isQuizCompleting={completeQuizMutation.isPending}
            userAnswer={userAnswers[currentQuestionIndex]}
            hasAnswered={answeredQuestions.has(currentQuestionIndex)}
            lastAnswerResponse={submitAnswerMutation.data}
            currentScore={currentScore}
            timeLimit={quizTimeLimit || undefined}
            onTimeUp={handleTimeUp}
            isTimerPaused={isTimerPaused}
          />
        )}

        {currentState === 'results' && quizResults && (
          <ResultsScreen
            results={quizResults}
            onRetakeQuiz={handleRetakeQuiz}
          />
        )}

        {/* Loading state */}
        {startQuizMutation.isPending && currentState === 'quiz' && (
          <div className="flex items-center justify-center p-8">
            <div className="text-muted-foreground">Carregando quiz...</div>
          </div>
        )}

        {/* Footer */}
        <footer className="text-center mt-12 pt-8 border-t border-border">
          <p className="text-muted-foreground text-sm">
            © 2024 Quiz POO. Feito com <i className="fas fa-heart text-destructive"></i> para aprendizado.
          </p>
        </footer>
      </div>
    </div>
  );
}
