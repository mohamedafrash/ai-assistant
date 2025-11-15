# Implementation Plan

- [x] Phase 1 – Backend skeleton
  - [x] Initialize Express app and server entry point
  - [x] Connect to MongoDB
  - [x] Add basic health check endpoint
  - [x] Implement auth routes (signup/login)
  - [x] Add JWT auth middleware
  - [x] Create `User` model with hashed passwords

- [x] Phase 2 – Frontend auth & app shell
  - [x] Create `/auth/login` and `/auth/signup` pages
  - [x] Implement authentication forms and validation
  - [x] Integrate with backend auth API
  - [x] Store auth state (JWT/cookies) and protect app routes
  - [x] Create main `/app` layout (nav, sidebar, content area)

- [ ] Phase 3 – AI chat & formula workspace
  - [ ] Implement `POST /api/chat` endpoint using OpenAI API
  - [ ] Implement `POST /api/formulas/evaluate` endpoint
  - [ ] Build dual-panel chat UI (messages + context panel)
  - [ ] Build formula calculation workspace (formula editor, results view)
  - [ ] Persist conversations, formulas, and results in MongoDB

- [ ] Phase 4 – Variable dashboard & exports
  - [ ] Implement variable-related APIs (list, detail, stats)
  - [ ] Build variable analysis dashboard UI
  - [ ] Implement export endpoints for Excel and PDF
  - [ ] Integrate export actions in UI (download links/buttons)

- [ ] Phase 5 – Polish, testing & deployment
  - [ ] Add basic backend tests (auth, chat, formulas, exports)
  - [ ] Add basic frontend tests (auth flow, chat, workspace, exports)
  - [ ] Improve error handling, loading states, and responsiveness
  - [ ] Configure environment variables for prod
  - [ ] Deploy frontend (Vercel) and backend (Node host) and smoke test
