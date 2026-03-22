## Peerow

**Peerow** is a B2B fund transfer and remittance platform.

This project is structured as:
- `frontend`: React + Vite single-page app.
- `backend`: Node.js + TypeScript + Express API backed by MongoDB.

### Prerequisites

- Node.js 18+
- A running MongoDB instance (local or cloud).

### Backend setup

```bash
cd peerow/backend
cp .env.example .env   # adjust values as needed
npm install
npm run dev
```

Backend runs by default on `http://localhost:5000`.

### Frontend setup

```bash
cd peerow/frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173` by default (Vite dev server).

