## 6. V1 Scope

The first version of Legder will contain **4 core capabilities**.

### 1. Unified API

Developers will get a **single unified API endpoint** for interacting with supported AI providers.

Instead of integrating each provider separately, developers will send requests to Legder, which will route the request to the selected provider/model.

### Supported Providers in V1

V1 will initially support:

- **Anthropic** — Claude models
- **Sarvam AI** — Sarvam models
- **Google Gemini** — Gemini models

Example:

```text
Developer Application
        │
        ▼
   Legder API
        │
   ┌────┼─────┐
   ▼    ▼     ▼
Claude Sarvam Gemini
```

The developer interacts with **one Legder interface**, while Legder handles the provider-specific API communication internally.

### V1 Goal

The goal of V1 is to prove that different AI providers can be accessed through a **common backend interface** without requiring the developer to implement each provider separately.

V1 will focus on:

> **One API → Multiple AI providers → Common interface**

## 2. Provider Adapter System

OpenLink will use a **provider adapter layer** to communicate with different AI providers.

Each supported provider will have its own adapter that translates the common OpenLink request into the provider's specific API format and converts the provider's response back into OpenLink's common response format.

### V1 Supported Adapters

```text
OpenLink
│
├── Anthropic Adapter
├── Sarvam AI Adapter
└── Gemini Adapter
```

### How it works

```text
Developer
    │
    ▼
OpenLink Unified API
    │
    ▼
Provider Adapter
    │
    ├── Anthropic ──→ Claude
    │
    ├── Sarvam ─────→ Sarvam Model
    │
    └── Gemini ─────→ Gemini Model
```

The developer does not need to implement the provider-specific API logic themselves.

### Responsibility of an Adapter

Each adapter will handle:

- Provider authentication
- Provider-specific API requests
- Provider-specific model parameters
- Provider-specific API responses
- Provider-specific errors
- Conversion to OpenLink's common format

### Example

The developer sends:

```json
{
  "provider": "anthropic",
  "model": "MODEL_NAME",
  "messages": [
    {
      "role": "user",
      "content": "Hello"
    }
  ]
}
```

OpenLink identifies the provider and sends the request through the **Anthropic Adapter**.

If the developer changes the provider to Gemini:

```json
{
  "provider": "gemini",
  "model": "MODEL_NAME",
  "messages": [
    {
      "role": "user",
      "content": "Hello"
    }
  ]
}
```

OpenLink uses the **Gemini Adapter** instead.

The core application does not need separate provider-specific integration code.

### V1 Goal

The adapter system should make adding another AI provider possible without rewriting the OpenLink core.

```text
New Provider
     ↓
New Adapter
     ↓
OpenLink Core remains unchanged
```

This will also make OpenLink easier for the open-source community to extend.

## 3. Normalized Response Layer

Different AI providers can return responses in different formats.

For example, Anthropic, Sarvam AI, and Gemini may have different response structures, field names, metadata, and error formats.

OpenLink will convert these provider-specific responses into a **common response format** before returning them to the developer.

### How it works

```text id="4g1j8q"
Developer Request
       │
       ▼
 OpenLink API
       │
       ▼
 Provider Adapter
       │
       ▼
 AI Provider
       │
       ▼
Provider-specific Response
       │
       ▼
Normalization Layer
       │
       ▼
Common OpenLink Response
       │
       ▼
Developer
```

### Common Response Format

For V1, OpenLink can expose a response structure such as:

```json
{
  "id": "response_123",
  "provider": "anthropic",
  "model": "MODEL_NAME",
  "content": "Hello! How can I help you?",
  "usage": {
    "input_tokens": 10,
    "output_tokens": 8,
    "total_tokens": 18
  }
}
```

The exact provider-specific response does not need to be exposed to the developer for the basic use case.

### What the Normalization Layer Handles

It will normalize common fields such as:

- Response ID
- Provider
- Model
- Generated content
- Token usage
- Finish/stop reason
- Request metadata where applicable

### Why This Matters

Without normalization:

```text
Developer
   │
   ├── Claude response format
   ├── Sarvam response format
   └── Gemini response format
```

The developer would still need provider-specific response handling.

With normalization:

```text
Claude ──┐
Sarvam ──┼──→ OpenLink ──→ Common Response
Gemini ──┘
```

The developer can build their application around **one predictable response structure**.

### V1 Goal

> **Different providers internally, one predictable response format externally.**

The normalization layer should be designed so that adding another provider does not require changing the developer-facing response format.

## 4. Error Handling & Reliability Layer

AI providers can return different types of errors, such as invalid API keys, invalid requests, rate limits, unavailable models, timeouts, or temporary provider failures.

OpenLink will provide a **consistent error-handling layer** so developers do not have to implement separate error-handling logic for every AI provider.

### How it works

```text
Developer Request
       │
       ▼
 OpenLink API
       │
       ▼
 Provider Adapter
       │
       ▼
 AI Provider
       │
       ├── Success ──→ Normalized Response
       │
       └── Error
             │
             ▼
      Error Handling Layer
             │
             ▼
      Standard OpenLink Error
```

### Common Error Format

Regardless of which provider generated the error, OpenLink will return a predictable structure.

Example:

```json
{
  "error": {
    "code": "PROVIDER_RATE_LIMITED",
    "message": "The selected provider has reached its rate limit.",
    "provider": "anthropic",
    "retryable": true
  }
}
```

Another example:

```json
{
  "error": {
    "code": "INVALID_API_KEY",
    "message": "The provider API key is invalid.",
    "provider": "sarvam",
    "retryable": false
  }
}
```

### Types of Errors V1 Will Handle

OpenLink will standardize common errors including:

- Invalid API key
- Invalid request
- Invalid model
- Rate limiting
- Provider unavailable
- Request timeout
- Network failure
- Provider API error
- Internal OpenLink error

### Reliability Features

V1 will also include basic reliability mechanisms:

#### 1. Timeouts

If a provider does not respond within a defined period, OpenLink will terminate the request instead of leaving the connection hanging indefinitely.

#### 2. Retry

For appropriate temporary failures, OpenLink can retry the request according to controlled retry rules.

Retries should **not** happen for errors such as invalid API keys or invalid requests.

#### 3. Request IDs

Each request will receive a unique request ID.

Example:

```text
request_id: req_8f29a1
```

This makes debugging and troubleshooting easier.

#### 4. Structured Logging

OpenLink will record useful operational information such as:

- Request ID
- Provider
- Model
- Request duration
- Success/failure
- Error type

Sensitive information such as API keys and user secrets must never be logged.

### V1 Goal

> **Different provider failures should produce predictable OpenLink errors, while basic timeout, retry, request tracking, and logging mechanisms improve reliability.**

The developer should be able to handle OpenLink errors without needing to understand every provider's internal error format.
