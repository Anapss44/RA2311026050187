# Notification System Design

## Architecture Overview

This document describes the architecture of the notification app frontend and its reusable logging middleware.

```
┌─────────────────────────────────────────────────────────┐
│                    Browser (Client)                     │
│                                                         │
│  ┌──────────────────────────────────────────────────┐   │
│  │           React Application (TypeScript)          │   │
│  │                                                   │   │
│  │  ┌─────────┐  ┌─────────┐  ┌──────────────────┐  │   │
│  │  │ Pages   │  │Components│  │  Hooks           │  │   │
│  │  │         │  │         │  │  (useAuth,        │  │   │
│  │  │Register │  │ Navbar  │  │   useFetch)       │  │   │
│  │  │Login    │  │ UserCard│  │                   │  │   │
│  │  │Dashboard│  │ Error   │  └──────────────────┘  │   │
│  │  └────┬────┘  │ Loading │                        │   │
│  │       │       └─────────┘                        │   │
│  │       ▼                                          │   │
│  │  ┌──────────────────────────────────────────┐    │   │
│  │  │            Services Layer                 │    │   │
│  │  │                                          │    │   │
│  │  │  authService ─── logService ─── apiService│    │   │
│  │  └───────┬──────────────┬──────────────┬────┘    │   │
│  │          │              │              │          │   │
│  └──────────┼──────────────┼──────────────┼─────────┘   │
│             │              │              │              │
│  ┌──────────▼──────────────▼──────────┐   │              │
│  │    Logging Middleware (Reusable)    │   │              │
│  │                                    │   │              │
│  │  Log(stack, level, package, msg)   │   │              │
│  │  ┌──────────┐  ┌───────────────┐  │   │              │
│  │  │ Validator │  │ Console Output│  │   │              │
│  │  └──────────┘  └───────────────┘  │   │              │
│  └─────────────────┬─────────────────┘   │              │
│                    │                     │              │
└────────────────────┼─────────────────────┼──────────────┘
                     │                     │
                     ▼                     ▼
        ┌────────────────────┐  ┌──────────────────────┐
        │ Evaluation Service │  │  JSONPlaceholder API  │
        │ /register          │  │  /users               │
        │ /auth              │  └──────────────────────┘
        │ /logs              │
        └────────────────────┘
```

## Logging Flow

Every significant action in the application flows through the logging middleware:

1. **User performs an action** (clicks button, submits form, navigates)
2. **Component/Hook/Page** calls `Log(stack, level, package, message)`
3. **Logging Middleware** validates the input (stack, level, package constraints)
4. **Two outputs simultaneously**:
   - Color-coded console log (for development)
   - POST request to `/evaluation-service/logs` (for production monitoring)

### Log Levels & When to Use Them

| Level | Color | Usage |
|-------|-------|-------|
| `debug` | Gray | Hook mount/unmount, state changes, internal flow |
| `info` | Blue | API calls, user actions, navigation, successful operations |
| `warn` | Orange | Validation failures, missing optional data, degraded functionality |
| `error` | Red | API failures, caught exceptions, critical errors |
| `fatal` | Bright Red | Unrecoverable errors (app crash, critical service unavailable) |

### Package Categories

| Package | What It Covers |
|---------|---------------|
| `api` | HTTP requests, API responses, network errors |
| `component` | UI interactions, button clicks, form submissions |
| `hook` | Custom hook lifecycle, state management operations |
| `page` | Page mount/unmount, route-level logic, redirects |
| `state` | Auth state changes, credential storage, data updates |
| `style` | CSS/styling related logs (reserved for future use) |

## Authentication Flow

```
┌──────────┐     POST /register      ┌───────────────────┐
│  User    │ ──────────────────────► │ Evaluation Service │
│ (Form)   │ ◄────────────────────── │                   │
│          │   { clientID,           │                   │
│          │     clientSecret }      │                   │
└──────┬───┘                         │                   │
       │                             │                   │
       │  Store in localStorage      │                   │
       │                             │                   │
       │      POST /auth             │                   │
       │ ──────────────────────────► │                   │
       │ ◄────────────────────────── │                   │
       │   { access_token }          │                   │
       │                             └───────────────────┘
       │  Store token in localStorage
       │
       │  Use token in Authorization header
       │  for all subsequent /logs POST requests
       ▼
```

## Data Flow — Dashboard

```
DashboardPage mounts
  → useEffect logs "page mounted"
  → useFetch(fetchUsers) called
    → Log("info", "api", "GET /users initiated")
    → axios.get("jsonplaceholder.typicode.com/users")
    → On success:
      → Log("info", "api", "fetched 10 users")
      → setData(users)
      → Render UserCard grid
    → On failure:
      → Log("error", "api", "fetch failed: ...")
      → Show ErrorBanner with retry
```

## Design Decisions

1. **Logging middleware is a separate module** — Not embedded in the React app. Can be published to npm independently and reused across multiple projects.

2. **Fire-and-forget logging** — `Log()` does not block the UI. API failures in logging are caught and warn'd to console, never crashing the app.

3. **Token via callback** — The middleware gets the token via `getToken()` callback on each call, ensuring it always uses the latest token without needing to reinitialize.

4. **Validation at runtime** — Even though TypeScript types enforce constraints at compile time, the validator also checks at runtime to catch any dynamic or incorrect values.

5. **localStorage for credentials** — Simple and sufficient for this demo. In production, would use httpOnly cookies or a secure token store.
