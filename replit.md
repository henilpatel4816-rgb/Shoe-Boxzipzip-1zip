# Shoe Box - E-commerce Platform

## Overview

Shoe Box is a full-stack e-commerce web application for a footwear retail business. The platform enables customers to browse products by category, view product details, and initiate purchases via WhatsApp. It includes an admin panel for product management and customer tracking. The application features a bold, dark-themed UI with red accents designed for a modern streetwear aesthetic.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS with custom design system
- **UI Components**: shadcn/ui component library (New York style variant)
- **Animations**: Framer Motion for page transitions and micro-interactions
- **Build Tool**: Vite with React plugin

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript (ESM modules)
- **API Design**: RESTful endpoints defined in `shared/routes.ts`
- **Authentication**: Dual auth system
  - Replit Auth (OpenID Connect) for SSO users
  - Custom bcrypt-based auth for admin and customer accounts
- **Session Management**: express-session with PostgreSQL store (connect-pg-simple)
- **File Uploads**: Multer for image handling

### Data Storage
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM with drizzle-zod for schema validation
- **Schema Location**: `shared/schema.ts` for core entities, `shared/models/auth.ts` for auth tables
- **Migrations**: Drizzle Kit with push strategy (`db:push` command)

### Core Data Models
1. **Products**: id, name, description, price, discount, category, mainImage, images array
2. **Admins**: email/password authentication for admin panel access
3. **Customers**: phone/password authentication with profile data
4. **Users**: Replit Auth users with optional admin flag
5. **Sessions**: PostgreSQL-backed session storage

### Key Design Patterns
- **Shared Types**: Schema definitions in `shared/` directory accessible by both client and server
- **Storage Interface**: `IStorage` interface pattern for database operations (supports swapping implementations)
- **API Route Definitions**: Centralized route definitions with Zod schemas for type-safe API contracts
- **Component Architecture**: Atomic design with reusable UI primitives from shadcn/ui

### Build System
- **Development**: Vite dev server with HMR, Express API proxy
- **Production**: esbuild bundles server code, Vite builds client to `dist/public`
- **Path Aliases**: `@/` for client source, `@shared/` for shared modules

## External Dependencies

### Database
- **PostgreSQL**: Primary database accessed via `DATABASE_URL` environment variable
- **Connection**: node-postgres (pg) Pool with Drizzle ORM wrapper

### Authentication Services
- **Replit Auth**: OpenID Connect provider for SSO (requires `REPL_ID`, `ISSUER_URL`, `SESSION_SECRET`)
- **Password Hashing**: bcryptjs for admin/customer credential storage

### Third-Party Integrations
- **WhatsApp**: Direct message links for purchase inquiries (hardcoded phone number in product details)
- **Google Fonts**: Inter and Oswald font families loaded via CDN

### Key NPM Packages
- `@tanstack/react-query`: Server state management
- `drizzle-orm` / `drizzle-kit`: Database ORM and migrations
- `express-session` / `connect-pg-simple`: Session management
- `passport` / `openid-client`: Replit Auth integration
- `multer`: File upload handling
- `zod`: Runtime validation for API contracts
- `framer-motion`: Animation library
- `react-icons`: Icon library including WhatsApp icon