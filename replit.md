# FUEL Learning Management System

## Overview

FUEL is a modern learning management system built with a React frontend and Express.js backend. The application provides a comprehensive platform for managing user profiles, learning sessions, and tracking progress through various training modules. It features a responsive dashboard with both user and admin functionalities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The frontend is built using React with TypeScript, leveraging a modern component-based architecture:
- **Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS with shadcn/ui component library
- **State Management**: TanStack Query for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Build Tool**: Vite for fast development and optimized builds

### Backend Architecture
The backend follows a RESTful API design pattern:
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Session Management**: In-memory storage with fallback to database
- **API Structure**: Modular route handlers with centralized error handling

### Data Storage Solutions
- **Primary Database**: PostgreSQL (configured for Neon Database)
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema Management**: Code-first approach with TypeScript schema definitions
- **Development Storage**: In-memory storage class for rapid prototyping

## Key Components

### Authentication System
- Simple email/password authentication
- Client-side session persistence using localStorage
- No complex token management - focuses on simplicity

### Profile Management
- Comprehensive user profiles with fields for college, location, domain, etc.
- Career development tracking (aspirations, strengths, development areas)
- Buddy and manager assignment system

### Learning Sessions
- Structured learning modules organized by categories
- Progress tracking with status indicators (not-started, in-progress, completed)
- Reflection and rating system for completed sessions
- Resource attachment capabilities

### Dashboard Interface
- Tabbed interface with dashboard, profile, sessions, and admin views
- Progress visualization with charts and progress bars
- Resource management for learning materials
- Admin functionality for user and content management

### UI Components
- Comprehensive component library based on Radix UI primitives
- Consistent design system using CSS variables for theming
- Responsive design optimized for both desktop and mobile
- Rich form components with validation support

## Data Flow

### User Authentication Flow
1. User submits login credentials
2. Backend validates against database/memory storage
3. User data returned and stored in localStorage
4. Application state updated to reflect authentication

### Profile Management Flow
1. User profile data fetched on dashboard load
2. Profile updates sent via PUT requests to backend
3. Optimistic updates with TanStack Query
4. Toast notifications for user feedback

### Learning Progress Flow
1. Sessions and user progress loaded from backend
2. Progress updates tracked in real-time
3. Reflection and rating data stored upon session completion
4. Progress metrics calculated and displayed in dashboard

## External Dependencies

### Frontend Dependencies
- **@tanstack/react-query**: Server state management and caching
- **@radix-ui/***: Headless UI components for accessibility
- **tailwindcss**: Utility-first CSS framework
- **wouter**: Lightweight routing library
- **date-fns**: Date manipulation utilities
- **lucide-react**: Icon library

### Backend Dependencies
- **drizzle-orm**: Type-safe ORM for PostgreSQL
- **@neondatabase/serverless**: Neon Database client
- **express**: Web application framework
- **tsx**: TypeScript execution for development

### Development Dependencies
- **vite**: Build tool and development server
- **typescript**: Type checking and compilation
- **esbuild**: Fast bundling for production builds

## Deployment Strategy

### Development Environment
- Vite development server for frontend hot reloading
- tsx for backend TypeScript execution
- Integrated development experience with Replit

### Production Build
- Frontend: Vite build process with optimized bundling
- Backend: esbuild compilation to ESM format
- Static assets served from Express with fallback to React app

### Database Strategy
- Development: Can use in-memory storage for rapid prototyping
- Production: PostgreSQL via Neon Database with connection pooling
- Schema management via Drizzle migrations

### Environment Configuration
- Database URL configuration via environment variables
- Flexible storage backend (memory vs database) based on setup
- Production-ready error handling and logging

The architecture prioritizes developer experience while maintaining production readiness, with clear separation of concerns and modern tooling throughout the stack.