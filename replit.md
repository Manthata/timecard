# Overview

This is a bilingual (English/Japanese) time card management system called "Kintai". It allows employees to clock in/out, track breaks, and view their work history. The system features a clean, modern UI with a kiosk-style clock-in interface and comprehensive time tracking capabilities.

## Key Features
- User authentication with session management
- Clock in/out functionality
- Break tracking (start/end)
- Time entry history with CSV export
- Bilingual interface (English/Japanese toggle)
- Real-time clock display with analog/digital views
- Time entry editing capabilities

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

**Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS v4 with custom theme configuration
- **State Management**: Zustand for global application state
- **Routing**: Wouter (lightweight React router)
- **Forms**: React Hook Form with Zod validation
- **Data Fetching**: TanStack Query (React Query) for server state management

**Key Design Patterns**:
- Component-based architecture with reusable UI components
- Custom hooks for shared logic (language, mobile detection, toast notifications)
- Centralized store for authentication and time entry state
- Protected routes requiring authentication

**Internationalization**:
- Custom i18n solution using Zustand store
- Translation keys mapped to English/Japanese strings
- Runtime language switching without page reload

## Backend Architecture

**Framework**: Express.js with TypeScript
- **Server Setup**: HTTP server with custom middleware for logging and JSON parsing
- **Session Management**: Express-session with in-memory store (MemoryStore)
- **Authentication**: Passport.js with Local Strategy for username/password auth
- **API Design**: RESTful endpoints under `/api` prefix

**Key Routes**:
- Authentication: `/api/login`, `/api/logout`, `/api/register`, `/api/user`
- Time Entries: CRUD operations for time tracking
- Breaks: Start/end break tracking within time entries

**Design Decisions**:
- Session-based authentication (not JWT) for simplicity
- Memory store for sessions (suitable for development/small deployments)
- Middleware for request logging with timestamps and duration tracking
- Raw body buffer capture for webhook verification if needed

## Data Layer

**ORM**: Drizzle ORM with Neon serverless PostgreSQL driver
- **Database**: PostgreSQL (via Neon serverless)
- **Schema Location**: `shared/schema.ts` for sharing between client/server
- **Connection Pooling**: Neon connection pool with WebSocket support

**Database Schema**:

1. **users table**
   - Stores user credentials and profile information
   - Fields: id (UUID), username (unique), password (hashed), name, role
   - Default role: "user"

2. **time_entries table**
   - Records daily work sessions
   - Fields: id (UUID), userId (FK), date, startTime, endTime, notes
   - Cascade delete when user is deleted

3. **breaks table**
   - Tracks break periods within work sessions
   - Fields: id (UUID), timeEntryId (FK), startTime, endTime
   - Cascade delete when time entry is deleted

**Schema Validation**:
- Drizzle-zod integration for runtime type safety
- Custom Zod preprocessors for flexible date/timestamp handling
- Insert/update schemas generated from table definitions

## Build & Deployment

**Development**:
- Vite dev server with HMR on port 5000
- Express server runs separately with tsx
- Proxy setup for API requests during development

**Production Build**:
- Client: Vite builds to `dist/public`
- Server: esbuild bundles to `dist/index.cjs` with selective dependency bundling
- Allowlist of dependencies bundled to reduce cold start times
- Static file serving from built client directory

**Build Optimizations**:
- Only critical dependencies bundled (DB drivers, core libraries)
- External dependencies kept as node_modules references
- Source maps included for debugging

# External Dependencies

## Third-Party Services

**Database**: Neon Serverless PostgreSQL
- WebSocket-based connection for serverless environments
- Environment variable: `DATABASE_URL`
- Connection pooling via `@neondatabase/serverless`

**Session Storage**: In-memory (MemoryStore)
- Suitable for development and single-instance deployments
- Production consideration: Should migrate to PostgreSQL session store (`connect-pg-simple`) for multi-instance setups
- Cookie-based session with configurable security settings

## Key Libraries

**UI Components**:
- Radix UI primitives for accessible components
- Lucide React for iconography
- date-fns for date formatting and manipulation
- embla-carousel for carousel functionality

**Form Handling**:
- React Hook Form for form state management
- Zod for schema validation
- @hookform/resolvers for integration

**Development Tools**:
- Replit-specific plugins for development experience
- Vite plugins for error overlay and dev banner
- Custom meta-images plugin for OpenGraph tag injection

## Security Considerations

**Authentication**:
- Passport Local Strategy with password hashing
- Session secret from environment variable
- Secure cookies in production with proxy trust
- CSRF protection through SameSite cookie policy

**Environment Variables**:
- `DATABASE_URL`: PostgreSQL connection string (required)
- `SESSION_SECRET`: Session encryption key (defaults provided for dev)
- `NODE_ENV`: Environment detection for security settings