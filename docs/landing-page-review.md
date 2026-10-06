# Landing Page Review

**Reviewed:** 2026-10-06  
**Scope:** Static review of `frontend/app/page.tsx` and the landing page's
`HeroRequest` and `RequestAccessForm` components, cross-checked against the
backend API and provider registry.

## Findings

### 1. [HIGH] The hero's copy-and-paste API example does not match the API

**Locations:** `frontend/component/landing/hero-request.tsx:6-10`

The sample calls `POST https://api.openlink.dev/v1/chat` with `model: "auto"`
and a chat `messages` array. The implemented backend route is
`POST /api/v1/generate`, and its schema requires `prompt` and `provider`.
Consequently, a developer copying this example cannot use it against the
current API contract. The example's displayed `200 OK` and Claude response
also look like a real result even though the component merely types out static
text.

**Recommendation:** Generate the snippet from the actual OpenLink API
contract and label any illustrative response as a mock, or connect the example
to a real request.

### 2. [HIGH] Automatic selection and cross-provider failover are promised but
not implemented

**Locations:** `frontend/app/page.tsx:9, 19-21, 34, 140, 254`;
`frontend/component/landing/hero-request.tsx:8-10`

The page says callers do not name a provider, OpenLink selects the "best"
provider, and a rate limit or timeout automatically retries on another
provider. The request schema currently requires a `provider`; the registry
only registers Gemini and Sarvam; and the generation service calls the
selected adapter with a timeout but has no retry or automatic-routing logic.
The landing page additionally lists Claude, which is not registered in the
current backend.

**Recommendation:** Either implement and test automatic routing, provider
fallback, and the advertised provider support before making these claims, or
revise the copy and example to describe the currently supported explicit
provider selection.

### 3. [HIGH] The access form claims to submit an application but only changes
local UI state

**Locations:** `frontend/component/landing/request-access-form.tsx:22-24`

Submitting a syntactically valid email prevents the browser's default form
submission and sets `sent` to `true`. No request is sent and no server-side
storage or mailing-list integration is called, yet the page then confirms
“request received” and “you're on the list.” Visitors can be misled into
believing their request was received.

**Recommendation:** Connect the form to a real endpoint and show success only
after the server confirms receipt. If intake is not available yet, show an
explicitly non-submitting state instead of a success confirmation.

### 4. [MEDIUM] Reliability and uptime figures are presented as measured facts
without a verifiable source

**Locations:** `frontend/app/page.tsx:37, 44, 51, 166, 304`

The page hardcodes per-provider reliability percentages, a `99.98%` uptime
claim, and says the provider figures were measured over the trailing 30 days.
The values are static frontend constants; the reviewed implementation does
not provide a data source or measurement window for these claims.

**Recommendation:** Populate these figures from documented monitoring data
and include the measurement period and methodology, or remove the numbers
until they can be substantiated.

### 5. [MEDIUM] Billing and key-management capabilities are advertised without
corresponding implemented flows

**Locations:** `frontend/app/page.tsx:25, 54-70, 149-160, 339-344`

The page promises one consolidated invoice with provider-level line items,
single-key creation and rotation, and a completed request-access onboarding
flow. These capabilities are not evidenced by the backend API or the
client-only request-access form reviewed here.

**Recommendation:** Verify these product capabilities end-to-end before
presenting them as available. Otherwise describe them as planned or remove the
claims.

## Positive observations

- The page has a clear section hierarchy and navigation anchors for the
  request flow and provider list.
- The access email field has an associated accessible label and native email
  validation.
- The hero animation respects reduced-motion preferences.
- The provider table allows horizontal scrolling on narrow viewports.

## Review limits

This was a static source review cross-checked against the backend route,
request schema, generation service, and provider registry. It did not verify
production deployment settings, external provider availability, uptime
monitoring, or billing infrastructure outside this repository.
