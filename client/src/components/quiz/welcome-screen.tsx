import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

interface WelcomeScreenProps {
  onStartQuiz: (timeLimit?: number, category?: string, randomize?: boolean, shuffleAnswers?: boolean) => void;
  isLoading: boolean;
  totalQuestions: number;
}

export default function WelcomeScreen({ onStartQuiz, isLoading, totalQuestions }: WelcomeScreenProps) {
  const [selectedTimeLimit, setSelectedTimeLimit] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [randomizeQuestions, setRandomizeQuestions] = useState(true);
  const [shuffleAnswers, setShuffleAnswers] = useState(true);

  // Fetch available categories
  const { data: categories = [] } = useQuery<string[]>({
    queryKey: ['/api/categories'],
  });

  const timeLimitOptions = [
    { value: null, label: "Sem limite de tempo", icon: "fa-infinity" },
    { value: 300, label: "5 minutos", icon: "fa-clock" },
    { value: 600, label: "10 minutos", icon: "fa-clock" },
    { value: 900, label: "15 minutos", icon: "fa-clock" },
  ];

  const handleStartQuiz = () => {
    onStartQuiz(
      selectedTimeLimit || undefined,
      selectedCategory || undefined,
      randomizeQuestions,
      shuffleAnswers
    );
  };

  return (
    <div className="bg-card rounded-2xl shadow-xl border border-border p-8 text-center">
      <div className="mb-6">
        <img 
          src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=400" 
          alt="Padrão geométrico abstrato" 
          className="rounded-xl shadow-lg w-full h-48 object-cover mb-6" 
        />
      </div>
      <h2 className="text-2xl font-semibold text-card-foreground mb-4">Pronto para Testar Seus Conhecimentos?</h2>
      <p className="text-muted-foreground mb-6 max-w-md mx-auto">
        Este quiz contém <span className="font-semibold text-secondary" data-testid="text-total-questions">{totalQuestions} questões</span> 
        sobre conceitos fundamentais de Programação Orientada a Objetos. Cada questão tem múltiplas opções de resposta.
      </p>
      <div className="bg-accent rounded-lg p-4 mb-6">
        <div className="flex items-center gap-4 justify-center text-sm text-accent-foreground">
          <div className="flex items-center gap-2">
            <i className="fas fa-check-circle text-success"></i>
            <span>Feedback imediato</span>
          </div>
          <div className="flex items-center gap-2">
            <i className="fas fa-trophy text-warning"></i>
            <span>Pontuação final</span>
          </div>
        </div>
      </div>
      
      {/* Category Selection */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-card-foreground mb-4">Categoria do Quiz</h3>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="w-full p-3 rounded-lg border-2 border-border hover:border-primary/50 focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 bg-background text-foreground"
          data-testid="category-select"
        >
          <option value="">Todas as categorias</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category === 'OOP' ? 'Programação Orientada a Objetos' : 
               category === 'Fundamentals' ? 'Fundamentos de Programação' :
               category === 'Data Structures' ? 'Estruturas de Dados' : category}
            </option>
          ))}
        </select>
      </div>

      {/* Timer Selection */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-card-foreground mb-4">Tempo limite</h3>
        <div className="grid grid-cols-2 gap-3">
          {timeLimitOptions.map((option) => (
            <button
              key={option.value || 'no-limit'}
              onClick={() => setSelectedTimeLimit(option.value)}
              className={`p-3 rounded-lg border-2 transition-all duration-200 ${
                selectedTimeLimit === option.value 
                  ? 'border-primary bg-primary/10 text-primary' 
                  : 'border-border hover:border-primary/50 hover:bg-accent/50'
              }`}
              data-testid={`timer-option-${option.value || 'no-limit'}`}
            >
              <div className="flex items-center gap-2 justify-center">
                <i className={`fas ${option.icon}`}></i>
                <span className="font-medium">{option.label}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Randomization Options */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-card-foreground mb-4">Opções de Randomização</h3>
        <div className="space-y-3">
          <label className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-accent/50 cursor-pointer">
            <input
              type="checkbox"
              checked={randomizeQuestions}
              onChange={(e) => setRandomizeQuestions(e.target.checked)}
              className="w-4 h-4 text-primary bg-background border-border rounded focus:ring-primary focus:ring-2"
              data-testid="randomize-questions-checkbox"
            />
            <div className="flex items-center gap-2">
              <i className="fas fa-shuffle text-secondary"></i>
              <span className="font-medium">Embaralhar ordem das questões</span>
            </div>
          </label>
          <label className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-accent/50 cursor-pointer">
            <input
              type="checkbox"
              checked={shuffleAnswers}
              onChange={(e) => setShuffleAnswers(e.target.checked)}
              className="w-4 h-4 text-primary bg-background border-border rounded focus:ring-primary focus:ring-2"
              data-testid="shuffle-answers-checkbox"
            />
            <div className="flex items-center gap-2">
              <i className="fas fa-random text-secondary"></i>
              <span className="font-medium">Embaralhar ordem das respostas</span>
            </div>
          </label>
        </div>
      </div>
      <button 
        onClick={handleStartQuiz}
        disabled={isLoading}
        className="bg-primary text-primary-foreground px-8 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
        data-testid="button-start-quiz"
      >
        {isLoading ? 'Iniciando...' : 'Iniciar Quiz'} <i className="fas fa-arrow-right ml-2"></i>
      </button>
    </div>
  );
}
