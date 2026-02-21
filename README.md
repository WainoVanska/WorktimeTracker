# Extra Project: Work-time tracking

## Deployment URL

- Client (Production): https://worktimetracker2.wainovanska.deno.net
- Server/API (Production): https://worktimetracker.wainovanska.deno.net

## Completed requirements:

### Core full-stack functionality
- Authentication (registration + login)
- Start/finish working sessions
- Concentration rating (1–7) after a session
- Statistics (total time, average concentration, total sessions)
- PostgreSQL persistence + migrations

### Integration tests
- Backend integration tests for API + database operations
- Coverage ≥ 80%

### Responsive styled UI
- Responsive layout for mobile/tablet/desktop
- Styled UI (TailwindCSS)

### End-to-end tests (Playwright)
- Register and login flow
- Start session → finish session → rate concentration flow
- View statistics flow

### Online deployment
- Public deployment URL
- Features work in production
- No browser console errors during normal use

## Running locally (required)

From the root of the unzipped project:

```sh
docker compose up --build
