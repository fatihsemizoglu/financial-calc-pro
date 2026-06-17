# FinancialCalcPro - Project Context & Session Memory

> **Last Updated:** 13 Nisan 2026 Pazartesi
> **Purpose:** This file tracks project state so we can resume work from where we left off.

---

## 📋 Project Overview

**FinancialCalcPro** is a comprehensive financial calculator and content management platform built with modern web technologies.

### Tech Stack

- **Frontend:** React 18.3.1 + TypeScript + Vite
- **UI Framework:** Radix UI + Tailwind CSS + Framer Motion
- **Backend:** Express.js (Node.js) + TypeScript (tsx)
- **Database:** MySQL/PostgreSQL with Drizzle ORM
- **Auth:** JWT + Session-based authentication
- **CMS:** TipTap rich text editor
- **External Services:** Supabase integration

### Key Features

1. **Financial Calculators** - Multiple calculator types with custom HTML calculator support
2. **Content Management System** - Blog management, categories, calculations
3. **Admin Dashboard** - Traffic analytics, feedback management, content scheduling
4. **Rich Text Editing** - TipTap-based editor with tables, images, formatting
5. **SEO Optimization** - Enhanced SEO components, search functionality
6. **User Feedback System** - Collection and management of user feedback
7. **Cookie/GDPR Compliance** - Cookie consent, KVKK, Privacy, Terms pages

---

## 🏗️ Project Structure

```
FinancialCalcPro/
├── client/              # Frontend React application
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   │   ├── ui/     # shadcn-style UI primitives
│   │   │   ├── admin/  # Admin-specific components
│   │   │   ├── Blog/   # Blog-related components
│   │   │   ├── Contact/ # Contact page components
│   │   │   └── Hero/   # Hero section components
│   │   ├── pages/      # Page components
│   │   │   ├── admin/  # Admin dashboard pages
│   │   │   ├── home/   # Home page components
│   │   │   └── blog/   # Blog pages
│   │   ├── contexts/   # React contexts
│   │   └── App.tsx     # Main application component
├── server/             # Express.js backend
├── drizzle/            # Database schema & migrations
└── docs/               # Documentation files
```

---

## 🔧 Development Commands

```bash
# Development
npm run dev              # Start development server (port 5555)
npm run dev:hot          # Development with hot reload
npm run dev:client       # Start Vite dev client only
npm run dev:server       # Start backend server only

# Build & Production
npm run build            # Build client and server
npm run build:client     # Build client with Vite
npm run build:server     # Build server with esbuild
npm start                # Start production server

# Database
npm run db:push          # Push Drizzle schema changes

# Type Checking
npm run check            # TypeScript type check
```

---

## 📊 Current Status

### Completed Features ✅

- [x] Admin authentication & authorization
- [x] Admin sidebar navigation
- [x] Blog management (CRUD operations)
- [x] Category management
- [x] Calculator management
- [x] Rich text editor (TipTap)
- [x] Feedback collection & management
- [x] Deleted items tracking
- [x] Content scheduling
- [x] Traffic dashboard
- [x] Cookie consent system
- [x] SEO components
- [x] Search functionality (including voice search)
- [x] Supabase integration
- [x] Email service (Resend)
- [x] reCAPTCHA v3 protection

### In Progress / To Be Done 🚧

- [ ] Complete TypeScript strict mode compliance
- [ ] Performance optimization (HMR, bundle size)
- [ ] Additional calculator types
- [ ] Enhanced analytics features
- [ ] Mobile responsiveness improvements
- [ ] Test coverage expansion

---

## 🗂️ Key Documentation Files

| File                                        | Purpose                         |
| ------------------------------------------- | ------------------------------- |
| `README.md`                                 | Project overview (needs update) |
| `API_DOCUMENTATION.md`                      | Backend API reference           |
| `ADMIN_ACCESS_GUIDE.md`                     | Admin setup & access            |
| `DESIGN_ELEMENTS_INVENTORY.md`              | UI component catalog            |
| `design_guidelines.md`                      | Design standards                |
| `design_spec_2026.md`                       | 2026 design specifications      |
| `SUPABASE_INTEGRATION_GUIDE.md`             | Supabase setup                  |
| `State_Persistence_Implementation_Guide.md` | Data persistence                |
| `COMPREHENSIVE_ERROR_REPORT_2026.md`        | Known issues                    |
| `REFACTORING_PLAN.md`                       | Refactoring roadmap             |

---

## 🔐 Environment Setup

**Required `.env` variables:**

```env
SUPABASE_URL=
SUPABASE_ANON_KEY=
NODE_ENV=development
PORT=5555
FRONTEND_URL=http://localhost:5173
JWT_SECRET=
SESSION_SECRET=
PASSWORD_PEPPER=
RESEND_API_KEY=
SITE_EMAIL=
VITE_RECAPTCHA_SITE_KEY=
RECAPTCHA_SECRET_KEY=
ADMIN_SEED_PASSWORD=
VITE_API_URL=http://localhost:5555
VITE_WS_URL=ws://localhost:5555/ws
```

See `.env.example` for full template.

---

## 🎯 Next Steps & Priorities

1. **Fix TypeScript strict mode errors** - Refer to `TYPESCRIPT_STRICT_MODE_GUIDE.md`
2. **Optimize bundle size** - Review HMR optimization guide
3. **Add comprehensive tests** - Increase test coverage
4. **Complete mobile responsiveness** - Priority on key user flows
5. **Deploy to production** - Final QA & security audit

---

## 📝 Active Session Notes

### 13 Nisan 2026

- **Session 1:** Initial project context analysis
  - Created QWEN.md for persistent project memory
  - Project has 562+ TSX files, extensive component library
  - Status: All core features implemented, optimization phase

- **Session 2:** Feedback category fix + UI improvements
  - Fixed feedback category not saving correctly (TrafficStorage.ts, feedback.ts)
  - Added debug logging for feedback submission
  - Deleted "Silinenler" (Deleted Items) page
  - Content Schedule page: Added inline BlogForm and CalcForm
  - Content Schedule page: Updated design with colorful gradients
  - Home page: Separated "Popüler Hesaplamalar" (auto) and "Editörün Seçtikleri" (manual)
  - Home page: Editor picks now shows with fallback (editor_pick → featured → latest 4)
  - CalculationDetail page: Changed to centered layout (max-w-4xl mx-auto) like BlogDetail
  - Related calculations moved from sidebar to bottom of page

- **Known Issues (from TypeScript check):**
  - 88 TypeScript strict mode errors (pre-existing)
  - TiptapEditor CSS properties error
  - SettingsContext type mismatch
  - FeedbackList undefined checks
  - Various route auth type issues

---

## 🚨 Known Issues (Summary)

See `COMPREHENSIVE_ERROR_REPORT_2026.md` for full details:

- TypeScript strict mode violations
- Some HMR performance issues in development
- Bundle size optimization needed
- Minor UI responsiveness issues on mobile

---

## 💡 Working Conventions

### Code Style

- TypeScript with strict mode preferred
- Functional components with hooks
- shadcn-style UI component patterns
- Tailwind CSS for styling
- Framer Motion for animations

### Git Workflow

- Feature branches for new work
- Commit frequently with descriptive messages
- Test before committing changes
- Update documentation with feature changes

### Testing

- Use Vitest for unit tests
- React Testing Library for component tests
- Run tests: `npm test` (when available)

---

## 📞 Quick Reference

**Admin Panel:** `/admin` routes
**Public Site:** `/` and content pages
**API Base:** `http://localhost:5555/api`
**WebSocket:** `ws://localhost:5555/ws`
**Dev Server:** Port 5555 (backend), 5173 (frontend Vite)

---

## 🔄 How to Resume Work

When returning to this project:

1. Read this file for current context
2. Check "Next Steps & Priorities" section
3. Review "Active Session Notes" for last work state
4. Check relevant documentation files for details
5. Run `npm run dev` to start development server
6. Update this file after significant changes

---

_This file should be updated after each significant work session._
