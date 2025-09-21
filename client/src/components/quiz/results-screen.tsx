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
    explanation: string;
  }>;
}

interface ResultsScreenProps {
  results: QuizResults;
  onRetakeQuiz: () => void;
}

export default function ResultsScreen({ results, onRetakeQuiz }: ResultsScreenProps) {
  const { score, totalQuestions, percentage } = results;

  const getPerformanceMessage = () => {
    if (percentage >= 90) {
      return {
        message: 'Excelente Trabalho! 🎉',
        description: 'Você tem um entendimento sólido dos fundamentos de POO.',
        icon: 'fas fa-trophy text-warning',
        bgClass: 'bg-warning/10'
      };
    } else if (percentage >= 70) {
      return {
        message: 'Bom Trabalho! 👍',
        description: 'Você tem um bom conhecimento de POO.',
        icon: 'fas fa-medal text-secondary',
        bgClass: 'bg-secondary/10'
      };
    } else {
      return {
        message: 'Continue Aprendendo! 📚',
        description: 'Há espaço para melhorar seus conhecimentos de POO.',
        icon: 'fas fa-graduation-cap text-primary',
        bgClass: 'bg-primary/10'
      };
    }
  };

  const performance = getPerformanceMessage();

  return (
    <div className="bg-card rounded-2xl shadow-xl border border-border p-8 text-center">
      <div className="mb-6">
        <div className={`w-24 h-24 mx-auto mb-4 rounded-full ${performance.bgClass} flex items-center justify-center text-4xl`}>
          <i className={performance.icon}></i>
        </div>
        <h2 className="text-3xl font-bold text-card-foreground mb-2">Quiz Completo!</h2>
        <p className="text-muted-foreground">Aqui está como você se saiu</p>
      </div>

      {/* Score Display */}
      <div className="bg-accent rounded-2xl p-6 mb-6">
        <div className="text-6xl font-bold text-foreground mb-2" data-testid="text-final-score">{score}</div>
        <div className="text-lg text-muted-foreground mb-4">
          de <span data-testid="text-total-questions">{totalQuestions}</span> questões corretas
        </div>
        <div className="w-full bg-muted rounded-full h-3">
          <div 
            className="bg-success h-3 rounded-full transition-all duration-500" 
            style={{ width: `${percentage}%` }}
            data-testid="score-progress-bar"
          />
        </div>
        <div className="text-sm text-muted-foreground mt-2">
          <span data-testid="text-percentage">{percentage}</span>% de Precisão
        </div>
      </div>

      {/* Performance Message */}
      <div className="mb-6" data-testid="performance-message">
        <p className="text-lg font-medium text-card-foreground mb-2">{performance.message}</p>
        <p className="text-muted-foreground">{performance.description}</p>
      </div>

      {/* Question Review */}
      <div className="text-left mb-6">
        <h3 className="text-lg font-semibold text-card-foreground mb-4 text-center">Revisão das Questões</h3>
        <div className="space-y-3" data-testid="review-list">
          {results.results.map((result, index) => (
            <div key={index} className="bg-accent/50 rounded-lg p-4" data-testid={`review-item-${index}`}>
              <div className="flex items-start gap-3">
                <div className={`w-6 h-6 rounded-full ${result.isCorrect ? 'bg-success' : 'bg-destructive'} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                  <i className={`fas ${result.isCorrect ? 'fa-check' : 'fa-times'} text-white text-xs`}></i>
                </div>
                <div className="flex-1">
                  <p className="font-medium text-card-foreground text-sm mb-1">{result.question}</p>
                  <p className="text-xs text-muted-foreground mb-2">
                    Sua resposta: <span className={`font-medium ${result.isCorrect ? 'text-success' : 'text-destructive'}`}>
                      {result.userAnswer >= 0 ? result.answers[result.userAnswer] : 'Não respondida'}
                    </span>
                    {result.isCorrect ? ' ✓' : ` (Correto: ${result.answers[result.correctAnswer]})`}
                  </p>
                  <div className="bg-accent/70 rounded-md p-2 border-l-2 border-primary/50">
                    <p className="text-xs text-muted-foreground font-medium mb-1">💡 Explicação:</p>
                    <p className="text-xs text-card-foreground">{result.explanation}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 justify-center">
        <button
          onClick={onRetakeQuiz}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-lg font-medium hover:bg-primary/90 transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
          data-testid="button-retake-quiz"
        >
          <i className="fas fa-redo"></i>
          Refazer Quiz
        </button>
        <button className="flex items-center gap-2 bg-secondary text-secondary-foreground px-6 py-3 rounded-lg font-medium hover:bg-secondary/90 transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
          <i className="fas fa-share"></i>
          Compartilhar Resultados
        </button>
      </div>
    </div>
  );
}
