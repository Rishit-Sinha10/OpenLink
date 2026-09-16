# Architecture Design

OpenLink architecture will consist of:

1. Tech Stack
2. System Design
3. Database
4. Components
5. Request Flow
6. Folder Structure
7. Infrastructure
8. Interfaces

---

## Architecture Diagram

The V1 architecture is backend-first. Applications call one OpenLink API, while the provider adapters isolate the differences between Anthropic, Sarvam AI, and Google Gemini.

```mermaid
flowchart LR
      app[Developer Application]
      web[Next.js Frontend\nDocs / Playground / Dashboard]
      api[OpenLink Unified API\nNestJS + TypeScript]

      subgraph OpenLink[OpenLink Backend]
            validation[Request Validation\nZod]
            core[Provider-agnostic OpenLink Core\nRequest ID and provider selection]
            adapter[Provider Adapter Layer]
            normalize[Response Normalization\nCommon OpenLink Response]
            errors[Error Handling and Reliability\nTimeouts / Retry / Standard Errors]
      end

      subgraph providers[AI Providers]
            anthropic[Anthropic\nClaude]
            sarvam[Sarvam AI]
            gemini[Google Gemini]
      end

      spec[OpenAPI Specification]
      logs[Structured Logging\nNo secrets]
      tests[Vitest Tests\nAPI / Adapters / Reliability]

      app -->|Common request| api
      web -->|Explore and configure| api
      api --> validation
      validation --> core
      core --> adapter
      adapter --> anthropic
      adapter --> sarvam
      adapter --> gemini
      anthropic --> normalize
      sarvam --> normalize
      gemini --> normalize
      normalize -->|Common response| api
      anthropic -. provider failure .-> errors
      sarvam -. provider failure .-> errors
      gemini -. provider failure .-> errors
      errors -->|Standard OpenLink error| api

      api -. documents .-> spec
      api -. observes .-> logs
      adapter -. independently verified by .-> tests
      validation -. verified by .-> tests
      errors -. verified by .-> tests
```

### Request and Response Boundary

```mermaid
sequenceDiagram
      participant D as Developer Application
      participant L as OpenLink API/Core
      participant A as Selected Provider Adapter
      participant P as AI Provider

      D->>L: Unified request(provider, model, messages)
      L->>L: Validate request and assign request ID
      L->>A: Translate common request
      A->>P: Provider-specific API request
      P-->>A: Provider response or provider error
      alt Successful response
            A->>L: Provider-specific response
            L->>L: Normalize fields and usage
            L-->>D: Common OpenLink response
      else Temporary failure
            A->>L: Timeout, rate limit, or network error
            L->>L: Apply controlled retry policy
            L-->>D: Standard retryable OpenLink error
      else Non-retryable failure
            A->>L: Invalid key, request, or model
            L-->>D: Standard non-retryable OpenLink error
      end
```

The core remains provider-agnostic: adding a provider means implementing a new adapter rather than changing the developer-facing API or common response format.

---

## 1. Tech Stack

### Frontend

**Next.js + React + TypeScript**

The frontend will primarily be used for:

- Documentation
- API playground
- Provider/model information
- Configuration interface
- Project/demo interface

The frontend is **not the core of OpenLink**. The backend remains the primary product.

---

### Backend

**NestJS + TypeScript**

NestJS will be the core backend framework responsible for:

- REST API
- Request validation
- Provider management
- Provider adapters
- Authentication/configuration
- Response normalization
- Error handling
- Reliability mechanisms
- Logging
- API documentation

The backend architecture will be modular so that new AI providers can be added without modifying the core application unnecessarily.

---

### AI Providers — V1

OpenLink V1 will support:

- **Anthropic / Claude**
- **Sarvam AI**
- **Google Gemini**

Each provider will be implemented through a separate adapter.

```text
providers/
├── anthropic/
├── sarvam/
└── gemini/
```

---

### Validation

**Zod**

Zod will be used to validate incoming requests and provider-related data where appropriate.

Example:

```text
Client Request
      ↓
Validation
      ↓
OpenLink Core
      ↓
Provider Adapter
```

---

### API Specification

**OpenAPI**

OpenLink will expose an OpenAPI specification so developers can understand and integrate the API easily.

This is particularly important for an OSS infrastructure project because developers should be able to discover the API without reading the implementation code.

---

### Testing

**Vitest**

Testing will cover:

- API endpoints
- Provider adapters
- Request validation
- Response normalization
- Error handling
- Retry/timeout behaviour

Provider adapters should be testable independently from the rest of the system.

---

### Package Manager

**pnpm**

The project will use pnpm for dependency management.

If the repository later becomes a monorepo, pnpm workspaces can also manage packages such as:

```text
apps/
├── api
└── web

packages/
├── core
├── providers
└── sdk
```

However, this structure should only be introduced when the project actually needs it.

---

### Initial Tech Stack Summary

| Layer           | Technology      | Purpose                              |
| --------------- | --------------- | ------------------------------------ |
| Frontend        | Next.js + React | Dashboard, playground, documentation |
| Language        | TypeScript      | Shared type safety                   |
| Backend         | NestJS          | Core API/infrastructure              |
| Validation      | Zod             | Request/data validation              |
| API Spec        | OpenAPI         | API documentation                    |
| Testing         | Vitest          | Unit/integration testing             |
| Package Manager | pnpm            | Dependency management                |
| AI Provider 1   | Anthropic       | Claude integration                   |
| AI Provider 2   | Sarvam AI       | Sarvam integration                   |
| AI Provider 3   | Gemini          | Gemini integration                   |

### Architecture Principle

> **The OpenLink core should remain provider-agnostic.**

Provider-specific logic belongs inside provider adapters.

```text
                 OpenLink Core
                       │
          ┌────────────┼────────────┐
          ▼            ▼            ▼
      Anthropic      Sarvam       Gemini
      Adapter        Adapter      Adapter
```

This separation is the foundation for future OSS contributions.

A contributor should be able to add a new provider by implementing a provider adapter rather than rewriting the OpenLink core.
