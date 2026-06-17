# Muhasebe ve Finansal Hesaplama Platformu

## Overview

This is a comprehensive accounting and financial calculation platform built as a full-stack web application. The platform provides users with various financial calculators (VAT, interest, salary, etc.), organized by categories, with a blog system for educational content. It features a public-facing interface for performing calculations and a complete admin panel for content management.

The application serves Turkish-speaking users in the accounting and finance domain, offering professional calculation tools with detailed explanations, journal entry generation for accounting purposes, and social sharing capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**

- React 18 with TypeScript for type safety
- Vite as the build tool and development server
- Wouter for lightweight client-side routing
- React Query (TanStack Query) for server state management and caching

**UI Component Library**

- Shadcn/ui components built on Radix UI primitives
- Tailwind CSS for styling with custom design system
- Material Design principles adapted for financial applications
- Custom theme system supporting light/dark modes via CSS variables

**State Management Strategy**

- React Query handles all server state (calculations, categories, blog posts, settings)
- Local React state for UI interactions and form management
- No global state management library needed due to React Query's caching

**Design System**

- Professional, data-dense interface optimized for financial workflows
- Typography: Inter/Roboto fonts with tabular figures for numerical data
- Spacing system based on Tailwind's scale (2, 4, 6, 8, 12, 16)
- Component hierarchy emphasizes scannable information and efficient workflows
- Responsive grid layouts: 3-column for categories, 2-column for calculations, single-column mobile

### Backend Architecture

**Server Framework**

- Express.js as the HTTP server
- TypeScript for type safety across frontend and backend
- Separate development (Vite middleware) and production (static serving) entry points

**API Design**

- RESTful API structure with resource-based endpoints
- Routes organized by domain: `/api/categories`, `/api/calculations`, `/api/blog`, `/api/settings`
- CRUD operations for all content types
- Special endpoints for search, recent items, and related content

**Data Layer**

- Drizzle ORM for database interactions
- PostgreSQL as the primary database (configured for Neon serverless)
- Schema-first approach with Zod validation
- Type-safe queries with full TypeScript integration

**Database Schema**

- `users` - Admin authentication (username/password)
- `categories` - Calculation categories with ordering and icons
- `calculations` - Core calculation definitions with formulas, fields (JSON), and metadata
- `blog_posts` - Blog content with SEO fields and featured images
- `site_settings` - Global site configuration (logo, contact info, social links)

**Storage Abstraction**

- Interface-based storage layer (`IStorage`) for flexibility
- Supports both database and in-memory implementations
- UUID-based primary keys for all entities

### Authentication & Authorization

**Admin Authentication**

- Session-based authentication for admin users
- Password-based login (default: admin/admin123)
- Protected admin routes requiring authentication
- Logout functionality with session cleanup

**Security Considerations**

- Credentials passed via cookie-based sessions
- API endpoints validate admin access where needed
- Public endpoints (calculations, blog, categories) are open access

### Key Features & Workflows

**Public User Features**

1. **Smart Search** - AJAX-powered live search with voice input support (Web Speech API)
2. **Calculation Engine** - Dynamic form generation from JSON field definitions, safe formula evaluation
3. **Journal Entry Generation** - Automatic accounting journal entries for relevant calculations
4. **Social Sharing** - Share calculations via social media, email, or print
5. **Blog System** - SEO-optimized blog posts with related content suggestions

**Admin Features**

1. **Dashboard** - Statistics and overview of content
2. **Category Management** - Full CRUD with ordering and icon selection
3. **Calculation Management** - Complex form with JSON field editor and formula definition
4. **Blog Management** - Rich content editor with SEO metadata
5. **Site Settings** - Global configuration (logo, slogan, contact details, social links)

**Calculation System Design**

- Calculations defined by JSON schema for fields (name, label, type, validation)
- Formula stored as string expression, evaluated safely on client
- Example data provided for user guidance
- Results displayed with appropriate formatting (currency, percentages)
- Explanation sections for educational context

## External Dependencies

**Database & Hosting**

- PostgreSQL database (configured for Neon serverless hosting)
- Database connection via `@neondatabase/serverless` driver
- Drizzle ORM for migrations and schema management

**Third-Party Libraries**

- **Radix UI** - Accessible component primitives (dialogs, popovers, dropdowns, etc.)
- **TanStack Query** - Server state management and caching
- **React Hook Form** - Form state management with validation
- **Zod** - Schema validation for API requests and form data
- **date-fns** - Date formatting and manipulation
- **Lucide React** - Icon library
- **Embla Carousel** - Blog post carousel/slider

**Browser APIs**

- Web Speech API for voice search functionality
- Local Storage for client-side data persistence (if needed)
- Print API for calculation printing

**Development Tools**

- Vite plugins: runtime error overlay, cartographer (Replit), dev banner
- TypeScript for type checking
- Tailwind CSS with PostCSS for styling
- ESBuild for production bundling

**Fonts & Assets**

- Google Fonts: Inter (primary UI font)
- Custom favicon at `/favicon.png`

**Session Management**

- Express sessions with PostgreSQL store (`connect-pg-simple`)
- Cookie-based session persistence
