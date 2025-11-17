# AI Assistant – Chat, Formulas & Variable Analysis

This project is a full‑stack AI assistant you can run locally or extend:

- **AI chat** powered by OpenAI
- **Formula workspace** for evaluating expressions with variables
- **Variable dashboard** to analyze variables used in formulas
- **Exports** to CSV (Excel) and PDF

It’s designed as a clean starting point for others to **fork and build on**.

---

## Tech stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, `sonner` toasts
- **Backend**: Node.js, Express 5, TypeScript, MongoDB/Mongoose, OpenAI
- **Testing**: Jest + Testing Library (frontend), Jest + Supertest + `mongodb-memory-server` (backend)

---

## Project structure

```text
./backend/   # Express API, MongoDB models, Jest tests
./frontend/  # Next.js app, pages, components, Jest tests
```

---

## Getting started

### Prerequisites

- Node.js (LTS)
- `pnpm` installed globally
- A MongoDB instance (local or hosted)
- An OpenAI API key (or compatible provider) if you want real chat responses

### 1. Clone and install

```bash
git clone https://github.com/mohamedafrash/ai-assistant
cd ai-assistant

# Backend deps
cd backend
pnpm install

# Frontend deps
cd ../frontend
pnpm install
```

### 2. Configure environment

Backend (`backend/.env`):

```bash
cp backend/.env.example backend/.env
# then edit backend/.env with your real values
```

Frontend (`frontend/.env`):

```bash
cp frontend/.env.example frontend/.env
# set NEXT_PUBLIC_API_BASE_URL to your backend URL, e.g.
# NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
```

### 3. Run in development

In one terminal (backend):

```bash
cd backend
pnpm dev
```

In another terminal (frontend):

```bash
cd frontend
pnpm dev
```

Then open `http://localhost:3000` in your browser.

---

## Running tests

Backend tests:

```bash
cd backend
pnpm test
```

Frontend tests:

```bash
cd frontend
pnpm test
```

---

## Environment & configuration

- Backend env variables are documented in `backend/.env.example`.
- Frontend env variables are documented in `frontend/.env.example`.

You can deploy backend and frontend separately and point `NEXT_PUBLIC_API_BASE_URL` at the backend URL.

---

## Contributing

Issues and pull requests are welcome. If you plan a larger feature, consider opening an issue first to discuss the approach.

---

## License

This project is licensed under the **MIT License**. See [`LICENSE`](./LICENSE) for details.
