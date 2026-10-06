
# OpenLink

OpenLink is a full-stack application with a Next.js frontend and an Express-based backend that generates text via AI providers. It is for developers building on or extending the API.

## Table of Contents

- Description
- Features
- Requirements
- Installation
- Configuration
- Usage
- API Reference
- Project Structure
- Tests
- Documentation

## Features

- Generates text from a prompt using the `gemini` or `sarvam` AI provider.
- Serves interactive Swagger UI documentation locally.
- Validates requests with Zod and normalizes provider responses.
- Implements provider-specific error handling, timeouts, and authentication.
- Includes user authentication page with Supabase and OAuth integration (Google, GitHub).
## Requirements

- Node.js (for the backend)
- Bun (for the frontend; specified in `frontend/package.json`)

## Installation

### Backend

Install dependencies and start the development server.

```bash
cd backend
npm install
npm run dev
```

### Frontend

Install dependencies and start the development server.

```bash
cd frontend
bun install
bun run dev
```
## Configuration

The backend reads the following environment variables:

- `GEMINI_API_KEY` — Gemini API key.
- `GEMINI_MODEL` — Gemini model name (defaults to `gemini-3.6-flash`).
- `SARVAM_API_KEY` — Sarvam API key.
- `SARVAM_MODEL` — Sarvam model name (defaults to `sarvam-105b`).
- `SARVAM_BASE_URL` — Sarvam API base URL (defaults to `https://api.sarvam.ai/v1/chat/completions`).
- `PROVIDER_TIMEOUT_MS` — Provider request timeout in milliseconds (defaults to `30000`).
- `PORT` — Server port (defaults to `3000`).

The frontend is a standard Next.js app. No additional configuration is required.

## Usage

### Health Check

```bash
curl http://localhost:3000/api/health
```

### Generate Text

Send a `POST` request to `/api/v1/generate` with a JSON body containing `prompt` and `provider`.

```json
{
  "prompt": "What is the capital of France?",
  "provider": "gemini"
}
```

Supported providers are `gemini` and `sarvam`. The response is a normalized object with `provider`, `model`, and `content`.
## API Reference

### Endpoints

#### `GET /api/health`

Returns the service health status.

```json
{
  "status": "ok",
  "message": "OpenLink Backend Is Running Healthy",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

#### `POST /api/v1/generate`

Generates text using the specified AI provider.

**Request body:**

| Field    | Type   | Required | Description                        |
|----------|--------|----------|------------------------------------|
| `prompt` | string | yes      | Non-empty prompt for generation.   |
| `provider` | string | yes    | Provider name: `gemini` or `sarvam`. |

**Responses:**

| Status | Description                              |
|--------|------------------------------------------|
| `200`  | Generated text response.                 |
| `400`  | Invalid request (missing/empty fields).  |
| `404`  | Provider not supported.                  |
| `502`  | Provider authentication or generation failed. |
| `504`  | Provider request timed out.              |
| `500`  | Internal server error.                   |

### Documentation Endpoints

Interactive API documentation is available at `http://localhost:3000/docs`. The raw OpenAPI specification is served at `http://localhost:3000/docs.json`.

## Project Structure

```
OpenLink
├── backend/
│   └── src/
│       ├── app.ts                  # Express app setup and route mounting
│       ├── server.ts               # Server entry point
│       ├── routes/
│       │   └── unified-api.route.ts  # POST /api/v1/generate route
│       ├── controllers/
│       │   └── generate.controller.ts  # Request validation and response handling
│       ├── services/
│       │   └── generate.services.ts    # Orchestrates provider resolution and generation
│       ├── providers/
│       │   ├── index.ts              # Provider registry initialization
│       │   ├── gemini.provider.ts    # Gemini provider implementation
│       │   ├── sarvam.provider.ts    # Sarvam provider implementation
│       │   ├── provider.interface.ts # AIProvider interface
│       │   └── provider.registry.ts   # Provider lookup and error handling
│       ├── schema/
│       │   └── generate.schema.ts    # Zod validation for generate requests
│       ├── types/
│       │   └── generate.ts           # GenerateRequest and GenerateResponse types
│       ├── errors/
│       │   ├── appError.ts          # Custom application error class
│       │   └── error-codes.ts       # Standardized error codes
│       ├── middleware/
│       │   └── errorHandler.middleware.ts  # Centralized error response handler
│       ├── docs/
│       │   ├── docs.route.ts        # Serves Swagger UI and OpenAPI JSON
│       │   ├── openapi.ts           # OpenAPI 3.1.0 specification
│       │   └── openapi.test.ts       # Tests for OpenAPI document and endpoints
│       ├── integration/
│       │   ├── api.test.ts          # Integration tests for POST /api/v1/generate
│       │   └── test-env.ts          # Test environment variables
│       ├── utils/
│       │   ├── logger.ts            # Structured JSON logging
│       │   └── withTimeout.ts       # Promise timeout wrapper
│       ├── package.json
│       ├── tsconfig.json
│       └── .env
└── frontend/
    ├── app/
    │   ├── auth/                   # Authentication route
    │   ├── layout.tsx              # Root layout with Geist fonts
    │   └── page.tsx                # Default Next.js page
    ├── component/                  # Reusable UI components and auth buttons
    ├── lib/
    │   └── docs/                   # Documentation content modules
    ├── utils/
    │   └── supabase/               # Supabase authentication helpers
    ├── package.json
    ├── next.config.ts
    ├── tsconfig.json
    └── public/
```
## Tests

Run the backend test suite.

```bash
cd backend
npm test
```

The tests cover:

- OpenAPI specification validation (`backend/src/docs/openapi.test.ts`)
- Provider unit tests (`backend/src/providers/gemini.provider.test.ts`, `backend/src/providers/sarvam.provider.test.ts`, `backend/src/providers/provider.registry.test.ts`)
- Schema validation (`backend/src/schema/generate.schema.test.ts`)
- Service logic (`backend/src/services/generate.services.test.ts`)
- Integration tests for the generate endpoint (`backend/src/integration/api.test.ts`)

The frontend has an ESLint configuration but no visible test scripts.

## Documentation

Additional design and scope documents are in the `docs/` directory:

- `docs/provider-agnostic-architecture.md` — implemented adapter architecture and provider extension guide.
- `docs/Architechture_Design.md`
- `docs/ledger_scope.md`
- `docs/mvp.md`

The `AGENTS.md` and `CLAUDE.md` files in the frontend root may contain agent-specific instructions.
