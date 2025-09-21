interface Question {
  id: string;
  question: string;
  answers: string[];
}

interface AnswerResponse {
  correct: boolean;
  correctAnswer: number;
  correctAnswerText: string;
  currentScore: number;
}

import Timer from './timer';

interface QuizScreenProps {
  question: Question;
  currentQuestionIndex: number;
  totalQuestions: number;
  onAnswerSelect: (answerIndex: number) => void;
  onNextQuestion: () => void;
  onPreviousQuestion: () => void;
  onFinishQuiz: () => void;
  isAnswerSubmitting: boolean;
  isQuizCompleting: boolean;
  userAnswer: number;
  hasAnswered: boolean;
  lastAnswerResponse?: AnswerResponse;
  currentScore: number;
  timeLimit?: number;
  onTimeUp?: () => void;
  isTimerPaused?: boolean;
}

export default function QuizScreen({
  question,
  currentQuestionIndex,
  totalQuestions,
  onAnswerSelect,
  onNextQuestion,
  onPreviousQuestion,
  onFinishQuiz,
  isAnswerSubmitting,
  isQuizCompleting,
  userAnswer,
  hasAnswered,
  lastAnswerResponse,
  currentScore,
  timeLimit,
  onTimeUp,
  isTimerPaused = false
}: QuizScreenProps) {
  const progress = ((currentQuestionIndex + 1) / totalQuestions) * 100;
  const letters = ['A', 'B', 'C', 'D'];
  const isLastQuestion = currentQuestionIndex === totalQuestions - 1;

  const getButtonStyle = (answerIndex: number) => {
    if (!hasAnswered) {
      return "answer-option w-full text-left p-4 rounded-xl border-2 border-border hover:border-primary/50 hover:bg-accent/50 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 group";
    }

    let baseStyle = "answer-option w-full text-left p-4 rounded-xl border-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 group cursor-default";
    
    if (lastAnswerResponse) {
      if (answerIndex === lastAnswerResponse.correctAnswer) {
        return `${baseStyle} border-success bg-success/10`;
      } else if (answerIndex === userAnswer && !lastAnswerResponse.correct) {
        return `${baseStyle} border-destructive bg-destructive/10`;
      }
    }
    
    return `${baseStyle} border-border`;
  };

  const getLetterStyle = (answerIndex: number) => {
    if (!hasAnswered) {
      return "w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm font-medium text-muted-foreground group-hover:bg-primary/20 group-hover:text-primary transition-colors";
    }

    let baseStyle = "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors";
    
    if (lastAnswerResponse) {
      if (answerIndex === lastAnswerResponse.correctAnswer) {
        return `${baseStyle} bg-success text-white`;
      } else if (answerIndex === userAnswer && !lastAnswerResponse.correct) {
        return `${baseStyle} bg-destructive text-white`;
      }
    }
    
    return `${baseStyle} bg-muted text-muted-foreground`;
  };

  return (
    <div>
      {/* Progress Bar */}
      <div className="bg-card rounded-2xl border border-border p-6 mb-6">
        <div className="flex justify-between items-center mb-4">
          <span className="text-sm font-medium text-muted-foreground">Progresso</span>
          <div className="flex items-center gap-4">
            {timeLimit && onTimeUp && (
              <Timer 
                timeLimit={timeLimit} 
                onTimeUp={onTimeUp}
                isPaused={isTimerPaused}
                autoStart={true}
              />
            )}
            <span className="text-sm font-medium text-foreground" data-testid="text-question-progress">
              Questão {currentQuestionIndex + 1} de {totalQuestions}
            </span>
          </div>
        </div>
        <div className="w-full bg-accent rounded-full h-2">
          <div 
            className="bg-secondary h-2 rounded-full transition-all duration-300" 
            style={{ width: `${progress}%` }}
            data-testid="progress-bar"
          />
        </div>
        <div className="flex justify-between items-center mt-2">
          <span className="text-xs text-muted-foreground">Pontuação atual: {currentScore}</span>
          <span className="text-xs text-muted-foreground">{Math.round(progress)}% completo</span>
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-card rounded-2xl shadow-xl border border-border p-8 mb-6">
        <div className="mb-6">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium mb-4">
            <i className="fas fa-question-circle"></i>
            <span data-testid="text-question-number">Questão {currentQuestionIndex + 1}</span>
          </div>
          <h2 className="text-xl font-semibold text-card-foreground mb-6" data-testid="text-question">
            {question.question}
          </h2>
        </div>

        {/* Answer Options */}
        <div className="space-y-3">
          {question.answers.map((answer, index) => (
            <button
              key={index}
              onClick={() => !hasAnswered && onAnswerSelect(index)}
              disabled={hasAnswered || isAnswerSubmitting}
              className={getButtonStyle(index)}
              data-testid={`button-answer-${index}`}
            >
              <div className="flex items-center gap-3">
                <span className={getLetterStyle(index)}>
                  {letters[index]}
                </span>
                <span className="font-medium text-card-foreground">{answer}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Feedback Section */}
        {hasAnswered && lastAnswerResponse && (
          <div className={`mt-6 p-4 rounded-xl ${lastAnswerResponse.correct ? 'bg-success/10' : 'bg-destructive/10'}`} data-testid="feedback-section">
            <div className="flex items-center gap-3 mb-2">
              <i className={`fas text-xl ${lastAnswerResponse.correct ? 'fa-check-circle text-success' : 'fa-times-circle text-destructive'}`}></i>
              <span className={`font-semibold text-lg ${lastAnswerResponse.correct ? 'text-success' : 'text-destructive'}`}>
                {lastAnswerResponse.correct ? 'Correto!' : 'Incorreto'}
              </span>
            </div>
            <p className="text-sm opacity-90" data-testid="text-feedback">
              {lastAnswerResponse.correct 
                ? 'Muito bem! Você acertou.' 
                : `A resposta correta é: ${lastAnswerResponse.correctAnswerText}`}
            </p>
          </div>
        )}

        {/* Loading state for answer submission */}
        {isAnswerSubmitting && (
          <div className="mt-6 p-4 rounded-xl bg-accent" data-testid="loading-answer">
            <div className="flex items-center gap-3">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
              <span className="text-sm text-muted-foreground">Verificando resposta...</span>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-8 pt-6 border-t border-border">
          <button
            onClick={onPreviousQuestion}
            disabled={currentQuestionIndex === 0}
            className="flex items-center gap-2 px-4 py-2 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            data-testid="button-previous"
          >
            <i className="fas fa-arrow-left"></i>
            Anterior
          </button>
          
          {!isLastQuestion && hasAnswered && (
            <button
              onClick={onNextQuestion}
              className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
              data-testid="button-next"
            >
              Próxima
              <i className="fas fa-arrow-right"></i>
            </button>
          )}
          
          {isLastQuestion && hasAnswered && (
            <button
              onClick={onFinishQuiz}
              disabled={isQuizCompleting}
              className="flex items-center gap-2 bg-success text-white px-6 py-2 rounded-lg font-medium hover:bg-success/90 transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:opacity-50"
              data-testid="button-finish"
            >
              {isQuizCompleting ? 'Finalizando...' : 'Finalizar Quiz'}
              <i className="fas fa-flag-checkered"></i>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
