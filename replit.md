# Overview

This is a Role-Based Medical Chatbot Web Application built with a modern full-stack architecture. The application provides AI-powered medical assistance tailored to 8 different user roles (Patient, Doctor, Researcher, Student, Pharmacist, Nurse, Insurance Agent, and Caregiver). It uses Retrieval-Augmented Generation (RAG) to provide contextually relevant responses based on medical records and role-specific needs.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: shadcn/ui components with Radix UI primitives
- **Styling**: Tailwind CSS with custom medical-themed color variables
- **State Management**: React Query (@tanstack/react-query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Component Structure**: Modular components with role-based chat interface, message handling, and responsive design

## Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Pattern**: RESTful API with `/api/chat` and `/api/health` endpoints
- **Architecture Pattern**: Service-oriented with separated concerns (storage, AI services, RAG processing)
- **Data Processing**: CSV processor for medical records with embedding generation
- **Session Management**: In-memory storage with chat session tracking

## Database & Storage
- **Primary Database**: PostgreSQL with Drizzle ORM
- **Connection**: Neon Database serverless connection (@neondatabase/serverless)
- **Schema**: Structured tables for users, medical records, chat sessions, and chat messages
- **Storage Strategy**: Hybrid approach with in-memory storage for development and PostgreSQL for production
- **Embeddings**: Text embeddings stored as JSON strings in the database

## AI Integration
- **Primary AI Service**: OpenAI GPT-5 for response generation
- **RAG Implementation**: Custom RAG service with document retrieval and role-specific context generation
- **Embedding Strategy**: Simple hash-based embeddings for development (designed to be replaced with proper sentence transformers)
- **Role-Based Responses**: Tailored system prompts for each medical role type

## Authentication & Authorization
- **Current State**: Basic user schema prepared but not fully implemented
- **Planned Approach**: Username/password authentication with role-based access control
- **Session Management**: Cookie-based sessions with express-session (connect-pg-simple for PostgreSQL storage)

# External Dependencies

## Core Framework Dependencies
- **React Ecosystem**: React 18, React DOM, React Query for state management
- **Backend**: Express.js with TypeScript support via tsx
- **Build Tools**: Vite for frontend bundling, esbuild for backend compilation

## Database & ORM
- **Database**: PostgreSQL via Neon Database (@neondatabase/serverless)
- **ORM**: Drizzle ORM with drizzle-kit for migrations
- **Connection Pooling**: Built-in Neon serverless connection management

## AI & Machine Learning
- **OpenAI**: Official OpenAI SDK for GPT-5 integration
- **Planned ML Libraries**: SentenceTransformers (all-MiniLM-L6-v2) for embeddings, FAISS for vector search
- **Hugging Face**: Integration planned for Hippomistral model (emrecanacikgoz/hippomistral)

## UI & Styling
- **Component Library**: Radix UI primitives (@radix-ui/react-*) 
- **Styling**: Tailwind CSS with PostCSS, custom CSS variables for theming
- **Icons**: Font Awesome via CDN, Lucide React icons
- **Utility Libraries**: class-variance-authority for component variants, clsx for conditional classes

## Development & Build Tools
- **TypeScript**: Full TypeScript support across frontend and backend
- **Development**: Replit-specific plugins for development environment
- **CORS**: cors package for cross-origin requests
- **Validation**: Zod for schema validation and type safety

## Planned Integrations
- **Vector Database**: FAISS for efficient similarity search
- **ML Pipeline**: Local embedding generation with SentenceTransformers
- **Model Serving**: Hugging Face Transformers for local model inference
- **Hardware Acceleration**: accelerate library for GPU/CPU optimization