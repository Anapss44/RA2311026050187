# Notification App Frontend + Logging Middleware

A production-grade React TypeScript application demonstrating a reusable logging middleware integrated with a protected evaluation-service API.

## Project Structure

```
├── logging_middleware/          # Reusable logging module
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── index.ts            # Public API exports
│       ├── logger.ts           # Core Log() function
│       ├── types.ts            # Strict union types
│       └── validator.ts        # Runtime input validation
│
├── notification_app_fe/        # React TypeScript frontend
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── index.html
│   └── src/
│       ├── main.tsx            # Entry point
│       ├── App.tsx             # Root with routing
│       ├── index.css           # Design system
│       ├── services/
│       │   ├── authService.ts  # Registration + auth API
│       │   ├── logService.ts   # Logger initialization
│       │   └── apiService.ts   # Public API fetcher
│       ├── hooks/
│       │   ├── useAuth.ts      # Auth state management
│       │   └── useFetch.ts     # Generic data fetching
│       ├── pages/
│       │   ├── RegisterPage.tsx
│       │   ├── LoginPage.tsx
│       │   └── DashboardPage.tsx
│       ├── components/
│       │   ├── Navbar.tsx
│       │   ├── UserCard.tsx
│       │   ├── LoadingSpinner.tsx
│       │   └── ErrorBanner.tsx
│       └── types/
│           └── index.ts
│
├── notification_system_design.md
├── README.md
└── .gitignore
```

## Setup Steps

### Prerequisites
- Node.js 18+ and npm

### 1. Install Dependencies

```bash
# Install logging middleware dependencies
cd logging_middleware
npm install

# Install frontend dependencies
cd ../notification_app_fe
npm install
```

### 2. Run the Development Server

```bash
cd notification_app_fe
npm run dev
```

The app will open at `http://localhost:5173`.

### 3. Usage Flow

1. **Register** — Fill the registration form → submits to `/evaluation-service/register` → stores clientID/clientSecret
2. **Login** — Click "Authenticate" → exchanges credentials for JWT → stores token
3. **Dashboard** — View user directory fetched from JSONPlaceholder API

## Logging Design

### The `Log()` Function

```typescript
Log(stack, level, package, message)
```

| Parameter | Type | Allowed Values |
|-----------|------|----------------|
| `stack` | string | `"frontend"`, `"backend"` |
| `level` | string | `"debug"`, `"info"`, `"warn"`, `"error"`, `"fatal"` |
| `package` | string | `"api"`, `"component"`, `"hook"`, `"page"`, `"state"`, `"style"` |
| `message` | string | Any descriptive message |

### How It Works

1. **Validates** inputs (all lowercase, within allowed values)
2. **Console outputs** with color-coded levels
3. **POST request** to `http://20.207.122.201/evaluation-service/logs`
4. **Non-blocking** — fire-and-forget, never crashes the app

### Where Logging Is Integrated

| Location | Level | Package | Example |
|----------|-------|---------|---------|
| API success | `info` | `api` | `"Registration successful for user@email.com"` |
| API failure | `error` | `api` | `"Auth failed: 401 Unauthorized"` |
| Button click | `info` | `component` | `"Login button clicked by user"` |
| Form submit | `info` | `component` | `"Registration form submitted"` |
| useEffect mount | `debug` | `hook` | `"DashboardPage mounted"` |
| Error handling | `error` | `page` | `"Dashboard render failed: Network Error"` |
| State change | `debug` | `state` | `"Auth state: authenticated=true"` |

## API Flow

### Registration
```
POST /evaluation-service/register
Body: { email, name, roll_no, access_code, github_username }
Response: { clientID, clientSecret }
→ Stored in localStorage
```

### Authentication
```
POST /evaluation-service/auth
Body: { clientID, clientSecret }
Response: { access_token }
→ Stored in localStorage as auth_token
```

### Logging
```
POST /evaluation-service/logs
Headers: { Authorization: "Bearer <token>" }
Body: { stack, level, package, message }
→ Sent on every Log() call
```

### Public Data
```
GET https://jsonplaceholder.typicode.com/users
→ Displayed on the Dashboard page
```

## Console Log Examples

When running the app, you'll see color-coded logs in the browser DevTools console:

```
[2026-05-02T10:30:00.000Z] [INFO] [frontend/page] App root component mounted
[2026-05-02T10:30:00.050Z] [DEBUG] [frontend/hook] useAuth hook mounted — initial auth state: authenticated=false
[2026-05-02T10:30:00.100Z] [DEBUG] [frontend/page] RegisterPage mounted
[2026-05-02T10:30:15.000Z] [INFO] [frontend/component] Registration form submitted by user
[2026-05-02T10:30:15.100Z] [INFO] [frontend/api] Registration attempt initiated for email: user@example.com
[2026-05-02T10:30:16.000Z] [INFO] [frontend/api] Registration successful — clientID: abc12345...
[2026-05-02T10:30:16.050Z] [DEBUG] [frontend/state] Auth credentials stored in localStorage
```

## Technology Stack

| Technology | Purpose |
|-----------|---------|
| React 19 | UI framework |
| TypeScript | Type safety |
| Vite | Build tool / dev server |
| Axios | HTTP client |
| React Router v7 | Client-side routing |
| Plain CSS | Styling (dark mode, glassmorphism) |
