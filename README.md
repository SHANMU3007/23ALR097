# Campus Notifications — Stage 1

Quick start

1. Create a `.env.local` file at the project root with your frontend API settings:

```
VITE_API_URL=http://4.224.186.213/evaluation-service
VITE_AUTH_TOKEN=your_token_here
VITE_DEBUG=true
```

2. The frontend reads these variables in [src/App.tsx](src/App.tsx#L81) and calls `GET ${API_URL}/notifications` with `Authorization: Bearer <token>` when a token is present.

3. Restart the Vite dev server after changing `.env.local` so the new values are picked up.

4. Install and run the frontend (dev server runs on http://localhost:3000):

```
npm install
npm run dev
```

3. Run the CLI priority script (writes `output/top_notifications.json`):

```
# PowerShell
$Env:AUTH_TOKEN="your_token_here"
npm run top-notifications
```

Files of interest

- `src/App.tsx` — React frontend that fetches notifications, prioritizes them (Placement>Result>Event + recency) and displays the Priority Inbox.
- `src/App.tsx` — React frontend that fetches notifications from `VITE_API_URL`, sends `VITE_AUTH_TOKEN` as a bearer token, prioritizes them (Placement>Result>Event + recency), and displays the Priority Inbox.
- `logging_middleware/logging.ts` and `logging_middleware/logging.js` — reusable `Log(stack, level, package, message)` middleware that posts to the evaluation logs API. Only lower-case `stack` and `level` are accepted; backend package values must be one of: `cache`, `controller`, `cron_job`, `db`, `domain`.
- `scripts/priority_notifications.js` — Node script to create `output/top_notifications.json`.
- `Notification_System_Design.md` — Stage 1 design explanation.

Notes

- Keep your `VITE_AUTH_TOKEN` and `AUTH_TOKEN` private. Do not commit secrets to the repo.
- For submission: include code, `Notification_System_Design.md`, screenshots of the frontend (desktop & mobile), and ensure logs were emitted to the evaluation server.
# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is enabled on this template. See [this documentation](https://react.dev/learn/react-compiler) for more information.

Note: This will impact Vite dev & build performances.

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
{
    "email": "shanmugapatelkanic.23aim@kongu.edu",
    "name": "shanmuga patel kani c",
    "rollNo": "23alr097",
    "accessCode": "RyZBcy",
    "clientID": "052969e6-b1f4-4027-95e6-a96cc9455792",
    "clientSecret": "FDkcGEnuXJSjXfaw"
}

{
    "token_type": "Bearer",
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJzaGFubXVnYXBhdGVsa2FuaWMuMjNhaW1Aa29uZ3UuZWR1IiwiZXhwIjoxNzc5MDg1Mzk0LCJpYXQiOjE3NzkwODQ0OTQsImlzcyI6IkFmZm9yZCBNZWRpY2FsIFRlY2hub2xvZ2llcyBQcml2YXRlIExpbWl0ZWQiLCJqdGkiOiJmODU4OWM0My05OTdiLTRlMTQtYjZhMi0wY2QxY2YzMjg1ZDUiLCJsb2NhbGUiOiJlbi1JTiIsIm5hbWUiOiJzaGFubXVnYSBwYXRlbCBrYW5pIGMiLCJzdWIiOiIwNTI5NjllNi1iMWY0LTQwMjctOTVlNi1hOTZjYzk0NTU3OTIifSwiZW1haWwiOiJzaGFubXVnYXBhdGVsa2FuaWMuMjNhaW1Aa29uZ3UuZWR1IiwibmFtZSI6InNoYW5tdWdhIHBhdGVsIGthbmkgYyIsInJvbGxObyI6IjIzYWxyMDk3IiwiYWNjZXNzQ29kZSI6IlJ5WkJjeSIsImNsaWVudElEIjoiMDUyOTY5ZTYtYjFmNC00MDI3LTk1ZTYtYTk2Y2M5NDU1NzkyIiwiY2xpZW50U2VjcmV0IjoiRkRrY0dFbnVYSlNqWGZhdyJ9.86zwZty2lC7fhE9pmrKQ-YM6KCU70CuW0PTipDgD1Ew",
    "expires_in": 1779085394
}

