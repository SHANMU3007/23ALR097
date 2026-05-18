# Stage 1

## Goal

- Fetch notifications from the provided API and compute a Priority Inbox showing the top N unread notifications.

## Approach

- Priority is a combination of notification type weight and recency.
- Assigned weights: Placement = 3, Result = 2, Event = 1.
- Sort notifications by (weight desc, timestamp desc) and select top N.

## Implementation

- `scripts/priority_notifications.js` (node script):
  - Fetches `http://4.224.186.213/evaluation-service/notifications` using `AUTH_TOKEN` from environment.
  - Prioritizes and writes `output/top_notifications.json` with the selected top notifications.

## Logging integration

- A reusable logging middleware is provided at `logging_middleware/logging.ts` and `logging_middleware/logging.js`.
- Use `Log(stack, level, package, message)` in your frontend/backend code. The function enforces lower-case `stack` and `level`, and only accepts backend package values in lower-case: `cache`, `controller`, `cron_job`, `db`, `domain`. For non-backend logs the `package` field will be empty.
- The logging endpoints are protected; provide an authorization token via `VITE_AUTH_TOKEN` (frontend) or `AUTH_TOKEN` (CLI/backend).

## How to run (local)

1. For the frontend app (Vite): create a `.env` file with `VITE_AUTH_TOKEN=your_token_here`.
2. Start the dev server (it runs on `http://localhost:3000`):

```
npm install
npm run dev
```

3. To run the priority script from CLI (writes `output/top_notifications.json`):

```
# PowerShell
$Env:AUTH_TOKEN="your_token_here"
npm run top-notifications
```

## Notes

- This Stage 1 deliverable focuses on the selection algorithm and logging. The frontend displays the Priority Inbox and emits logs for important events (fetch start, fetch success/failure, user refresh).
- Next steps: persist viewed/unviewed state, add UI to mark notifications read, and add tests.
