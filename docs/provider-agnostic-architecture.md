# Provider-Agnostic Adapter Architecture

OpenLink exposes one generation API while keeping provider-specific behavior
inside adapters. The core owns request validation, provider selection,
normalization at the API boundary, and standardized error handling. An adapter
owns the details of calling a provider and translating its response into the
OpenLink response shape.

## Current request flow

```mermaid
flowchart LR
    client[Client] --> route[POST /api/v1/generate]
    route --> controller[Controller: validate request]
    controller --> service[Generation service: select provider and enforce timeout]
    service --> registry[Provider registry]
    registry -->|gemini| gemini[Gemini adapter]
    registry -->|sarvam| sarvam[Sarvam adapter]
    gemini -->|GenerateResponse| service
    sarvam -->|GenerateResponse| service
    service --> controller
    controller -->|JSON response| client
    controller -. errors .-> errors[Central error handler]
    service -. errors .-> errors
    gemini -. provider errors .-> errors
    sarvam -. provider errors .-> errors
    errors -->|Standard OpenLink error| client
```

1. The controller parses the incoming body with the Zod generate schema. It
   rejects an empty prompt or provider with `400 INVALID_REQUEST`.
2. The generation service looks up the requested provider in the registry. An
   unknown name raises `404 PROVIDER_NOT_SUPPORTED`.
3. The service calls the adapter with a common `GenerateRequest` and applies
   the configured provider timeout (`PROVIDER_TIMEOUT_MS`, default 30 seconds).
4. The adapter makes the provider-specific request and maps the result to the
   common `GenerateResponse`.
5. The controller returns the common response as JSON. Errors flow through the
   error handler and are returned using OpenLink's standard `{ error: { code,
   message } }` shape.

## Core and adapter responsibilities

| Area | Responsibility |
| --- | --- |
| Generate schema and controller | Validate the public request and reject invalid input before provider execution. |
| Generation service | Resolve the selected adapter, enforce the timeout, log the operation, and translate timeouts or unexpected adapter failures into OpenLink errors. |
| Provider registry | Map provider names to `AIProvider` implementations and report unsupported providers. |
| Provider adapter | Handle provider credentials, model/configuration, provider-specific request and response formats, and provider failures. |
| Error handler | Convert `AppError` instances into consistent HTTP error responses and handle unexpected errors. |

The shared adapter contract is `AIProvider.generate(request)`, which accepts a
`GenerateRequest` and returns a `Promise<GenerateResponse>`. The public
generation request currently contains `prompt` and `provider`; the normalized
response contains `provider`, `model`, and `content`.

## Adding a provider

To add another provider without coupling the core to its API:

1. Implement `AIProvider` in a provider-specific module.
2. Keep that provider's authentication, configuration, request construction,
   response parsing, and provider-error mapping in the adapter.
3. Return the shared `GenerateResponse` shape from `generate`.
4. Register the implementation in `backend/src/providers/index.ts`.
5. Add adapter tests for successful normalization and relevant provider
   failures, and update the supported-provider API documentation.

The controller and generation service should continue to work through the
shared interface rather than importing a provider implementation directly.

## Current implementation

The registry currently registers `gemini` and `sarvam`. Gemini uses the
Google Generative AI client; Sarvam uses an HTTP request to its chat
completions endpoint. Both adapters return the same OpenLink response shape.

The generation service enforces a timeout but does not currently retry failed
requests. Provider-specific credentials and model names are configured through
environment variables; see the root [README](../README.md) for the current
configuration list.

## Relevant source

- [Provider contract](../backend/src/providers/provider.interface.ts)
- [Provider registry](../backend/src/providers/provider.registry.ts)
- [Registry initialization](../backend/src/providers/index.ts)
- [Generate controller](../backend/src/controllers/generate.controller.ts)
- [Generation service](../backend/src/services/generate.services.ts)
- [Generate schema](../backend/src/schema/generate.schema.ts)
- [Normalized request and response types](../backend/src/types/generate.ts)
- [Central error handler](../backend/src/middleware/errorHandler.middleware.ts)
