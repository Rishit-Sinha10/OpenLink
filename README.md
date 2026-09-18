# OpenLink

## API Documentation

Interactive API documentation (Swagger UI) is available locally at:

```
Local:
http://localhost:3000/docs
```

The raw OpenAPI specification is served at `http://localhost:3000/docs.json`.

The main endpoint is `POST /api/v1/generate`. It generates text for a prompt using a supported AI provider (`gemini` or `sarvam`).

Example request:

```json
{
  "prompt": "Explain REST APIs in 3 sentences",
  "provider": "sarvam"
}
```

See the Swagger UI at `/docs` for the full request/response schemas, examples, and error codes.