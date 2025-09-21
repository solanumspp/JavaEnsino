import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const questions = pgTable("questions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  question: text("question").notNull(),
  answers: jsonb("answers").notNull().$type<string[]>(),
  correctAnswer: integer("correct_answer").notNull(),
  explanation: text("explanation"), // detailed explanation for the answer
  category: text("category").notNull().default("OOP"), // question category
});

export const quizSessions = pgTable("quiz_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  score: integer("score").notNull().default(0),
  totalQuestions: integer("total_questions").notNull(),
  userAnswers: jsonb("user_answers").notNull().$type<number[]>(),
  completed: integer("completed").notNull().default(0), // 0 = false, 1 = true
  timeLimit: integer("time_limit"), // time limit in seconds, null = no limit
  timeStarted: integer("time_started"), // timestamp when quiz started
  timeRemaining: integer("time_remaining"), // remaining seconds when paused/completed
  questionOrder: jsonb("question_order").notNull().$type<string[]>(), // ordered question IDs for this session
  answerMappings: jsonb("answer_mappings").notNull().$type<number[][]>(), // shuffled answer indices for each question
  category: text("category"), // category filter applied
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertQuestionSchema = createInsertSchema(questions).omit({
  id: true,
});

export const insertQuizSessionSchema = createInsertSchema(quizSessions).omit({
  id: true,
});

export const answerSubmissionSchema = z.object({
  sessionId: z.string(),
  questionIndex: z.number(),
  answerIndex: z.number(),
});

export const quizStartSchema = z.object({
  category: z.string().optional(),
  randomize: z.boolean().optional(),
  shuffleAnswers: z.boolean().optional(),
  timeLimit: z.number().optional(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Question = typeof questions.$inferSelect;
export type InsertQuestion = z.infer<typeof insertQuestionSchema>;
export type QuizSession = typeof quizSessions.$inferSelect;
export type InsertQuizSession = z.infer<typeof insertQuizSessionSchema>;
export type AnswerSubmission = z.infer<typeof answerSubmissionSchema>;
