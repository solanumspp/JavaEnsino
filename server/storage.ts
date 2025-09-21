import { type User, type InsertUser, type Question, type QuizSession, type InsertQuizSession } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getQuestions(): Promise<Question[]>;
  getQuestionsByCategory(category: string): Promise<Question[]>;
  getCategories(): Promise<string[]>;
  createQuestion(question: Omit<Question, 'id'>): Promise<Question>;
  
  createQuizSession(session: InsertQuizSession): Promise<QuizSession>;
  getQuizSession(id: string): Promise<QuizSession | undefined>;
  updateQuizSession(id: string, updates: Partial<QuizSession>): Promise<QuizSession | undefined>;
  getQuestionById(id: string): Promise<Question | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private questions: Map<string, Question>;
  private quizSessions: Map<string, QuizSession>;

  constructor() {
    this.users = new Map();
    this.questions = new Map();
    this.quizSessions = new Map();
    
    // Initialize with OOP questions from the Java code
    this.initializeQuestions();
  }

  private initializeQuestions() {
    const allQuestions: Omit<Question, 'id'>[] = [
      // OOP Questions
      {
        question: "Qual pilar da POO permite reutilizar código?",
        answers: ["Herança", "Encapsulamento", "Polimorfismo", "Abstração"],
        correctAnswer: 0,
        explanation: "Herança permite que uma classe filha herde propriedades e métodos de uma classe pai, promovendo a reutilização de código e evitando duplicação.",
        category: "OOP"
      },
      {
        question: "Qual pilar da POO esconde os detalhes internos de uma classe?",
        answers: ["Herança", "Encapsulamento", "Polimorfismo", "Abstração"],
        correctAnswer: 1,
        explanation: "Encapsulamento é o princípio que oculta os detalhes internos de implementação de uma classe, expondo apenas o que é necessário através de uma interface pública.",
        category: "OOP"
      },
      {
        question: "Qual pilar da POO permite múltiplas formas de comportamento?",
        answers: ["Herança", "Encapsulamento", "Polimorfismo", "Abstração"],
        correctAnswer: 2,
        explanation: "Polimorfismo permite que objetos de diferentes classes sejam tratados de forma uniforme, mas cada um pode ter comportamentos específicos para os mesmos métodos.",
        category: "OOP"
      },
      {
        question: "O que é uma classe abstrata?",
        answers: ["Uma classe que não pode ser instanciada", "Uma classe sem métodos", "Uma classe privada", "Uma classe final"],
        correctAnswer: 0,
        explanation: "Uma classe abstrata serve como um modelo que não pode ser instanciado diretamente, mas pode ser herdado por outras classes que implementam seus métodos abstratos.",
        category: "OOP"
      },
      // Programming Fundamentals
      {
        question: "Qual é a complexidade de tempo de busca em um array ordenado usando busca binária?",
        answers: ["O(n)", "O(log n)", "O(n²)", "O(1)"],
        correctAnswer: 1,
        explanation: "A busca binária divide o espaço de busca pela metade a cada iteração, resultando em complexidade O(log n), muito mais eficiente que a busca linear.",
        category: "Fundamentals"
      },
      {
        question: "O que é recursão em programação?",
        answers: ["Um loop infinito", "Uma função que chama a si mesma", "Um tipo de variável", "Um algoritmo de ordenação"],
        correctAnswer: 1,
        explanation: "Recursão é uma técnica onde uma função chama a si mesma para resolver um problema, geralmente dividindo-o em subproblemas menores.",
        category: "Fundamentals"
      },
      // Data Structures
      {
        question: "Qual estrutura de dados segue o princípio LIFO (Last In, First Out)?",
        answers: ["Fila", "Pilha", "Lista Ligada", "Árvore"],
        correctAnswer: 1,
        explanation: "Uma pilha (stack) segue o princípio LIFO onde o último elemento inserido é o primeiro a ser removido, como uma pilha de pratos.",
        category: "Data Structures"
      },
      {
        question: "Em uma árvore binária completa com 7 nós, qual é a altura?",
        answers: ["2", "3", "4", "7"],
        correctAnswer: 0,
        explanation: "Uma árvore binária completa com 7 nós tem altura 2 (contando a partir de 0). Ela tem 3 níveis: raiz (nível 0), 2 nós no nível 1, e 4 nós no nível 2.",
        category: "Data Structures"
      }
    ];

    allQuestions.forEach(q => {
      const id = randomUUID();
      this.questions.set(id, { ...q, id });
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getQuestions(): Promise<Question[]> {
    return Array.from(this.questions.values());
  }

  async getQuestionsByCategory(category: string): Promise<Question[]> {
    return Array.from(this.questions.values()).filter(q => q.category === category);
  }

  async getCategories(): Promise<string[]> {
    const categories = new Set(Array.from(this.questions.values()).map(q => q.category));
    return Array.from(categories).sort();
  }

  async createQuestion(question: Omit<Question, 'id'>): Promise<Question> {
    const id = randomUUID();
    const newQuestion: Question = { ...question, id };
    this.questions.set(id, newQuestion);
    return newQuestion;
  }

  async getQuestionById(id: string): Promise<Question | undefined> {
    return this.questions.get(id);
  }

  async createQuizSession(session: InsertQuizSession): Promise<QuizSession> {
    const id = randomUUID();
    const newSession: QuizSession = { 
      id,
      score: session.score || 0,
      totalQuestions: session.totalQuestions,
      userAnswers: session.userAnswers,
      completed: session.completed || 0,
      timeLimit: session.timeLimit || null,
      timeStarted: session.timeStarted || null,
      timeRemaining: session.timeRemaining || null,
      questionOrder: session.questionOrder,
      answerMappings: session.answerMappings,
      category: session.category || null
    };
    this.quizSessions.set(id, newSession);
    return newSession;
  }

  async getQuizSession(id: string): Promise<QuizSession | undefined> {
    return this.quizSessions.get(id);
  }

  async updateQuizSession(id: string, updates: Partial<QuizSession>): Promise<QuizSession | undefined> {
    const session = this.quizSessions.get(id);
    if (!session) return undefined;
    
    const updatedSession = { ...session, ...updates };
    this.quizSessions.set(id, updatedSession);
    return updatedSession;
  }
}

export const storage = new MemStorage();
