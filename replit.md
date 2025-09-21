# Overview

This is a quiz application focused on Object-Oriented Programming (OOP) concepts, built with a modern full-stack architecture. The application presents users with multiple-choice questions about OOP fundamentals like inheritance, encapsulation, polymorphism, and abstraction. It features an interactive quiz interface with immediate feedback, progress tracking, and detailed results showing correct answers and explanations.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client-side is built using **React 18** with **TypeScript** and follows a component-based architecture:

- **Routing**: Uses Wouter for lightweight client-side routing
- **State Management**: Leverages React Query (TanStack Query) for server state management and React hooks for local state
- **UI Framework**: Implements Shadcn/UI components built on top of Radix UI primitives
- **Styling**: Uses Tailwind CSS with custom CSS variables for theming support
- **Build Tool**: Vite for development and production builds

The frontend is organized into logical directories:
- `/components/ui` - Reusable UI components from Shadcn/UI
- `/components/quiz` - Quiz-specific components (welcome screen, quiz screen, results screen)
- `/pages` - Page-level components
- `/hooks` - Custom React hooks
- `/lib` - Utility functions and configurations

## Backend Architecture
The server follows a **REST API** pattern built with **Express.js**:

- **Framework**: Express.js with TypeScript
- **API Design**: RESTful endpoints for quiz operations (`/api/questions`, `/api/quiz/start`, `/api/quiz/answer`)
- **Data Storage**: Currently uses in-memory storage with a well-defined interface that can be easily swapped for database persistence
- **Validation**: Zod schemas for request/response validation
- **Development Setup**: Hot reload with tsx and proper error handling middleware

## Data Storage Solutions
The application uses a **repository pattern** with an abstraction layer:

- **Current Implementation**: MemStorage class for in-memory data persistence
- **Database Ready**: Drizzle ORM configuration for PostgreSQL with schema definitions
- **Schema Design**: Separate tables for users, questions, and quiz sessions with proper relationships
- **Migration Support**: Drizzle Kit for database schema management

The data models include:
- Users (authentication ready)
- Questions (with multiple choice answers and correct answer tracking)
- Quiz Sessions (for tracking user progress and scores)

## Authentication and Authorization
While user authentication is architecturally prepared with user schema and session handling, the current implementation focuses on anonymous quiz taking. The infrastructure supports:

- User registration and login (schema defined)
- Session management with connect-pg-simple
- Password handling (validation ready)

## External Service Integrations
The application is designed for deployment flexibility:

- **Database**: Configured for Neon PostgreSQL (serverless)
- **Development Tools**: Replit-specific plugins for development experience
- **Asset Management**: Support for attached assets and static file serving
- **Session Storage**: PostgreSQL-based session storage for production scalability

The architecture prioritizes type safety, maintainability, and scalability while providing a smooth user experience for learning OOP concepts through interactive quizzing.

# External Dependencies

## Database
- **Neon PostgreSQL**: Serverless PostgreSQL database for production data persistence
- **Drizzle ORM**: Type-safe database toolkit for schema management and queries
- **connect-pg-simple**: PostgreSQL session store for Express sessions

## UI and Styling
- **Shadcn/UI**: Modern React component library built on Radix UI primitives
- **Radix UI**: Low-level UI primitives for accessible component building
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Lucide React**: Icon library for consistent iconography

## State Management and Data Fetching
- **TanStack React Query**: Server state management and caching
- **React Hook Form**: Form state management with validation
- **Zod**: Schema validation for type-safe data handling

## Development and Build Tools
- **Vite**: Fast build tool and development server
- **TypeScript**: Type safety and developer experience
- **ESBuild**: Fast JavaScript bundler for production builds
- **Replit Plugins**: Development experience enhancements for Replit environment

## Routing and Navigation
- **Wouter**: Lightweight React router for client-side navigation

## Utilities
- **date-fns**: Date manipulation and formatting
- **clsx & class-variance-authority**: Conditional CSS class utilities
- **nanoid**: Unique ID generation for sessions and entities