# GC Atlas

The Atlas entry point is `src/pages/atlas/index.tsx`. Atlas and UW Flow share the navigation, landing and Explore layouts, search worker, search bar, results tabs, table, filters and modal. It calls CourseReview directly through REST. The UW Flow Go services and Hasura are unnecessary for Atlas.

## Explore

Both `/courses` and `/explore` use CourseReview's `GET /api/explore/` index. Run the updated backend with the frontend. The index contains course titles, instructors, offerings, review counts and the current and next term. Only signed-in users receive quality and difficulty scores. The browser filters the complete index and renders additional rows on scroll. Professor counts include reviews matching an instructor by name and course. They exclude unmatched names.

## Local development

Use the Bun version in `.bun-version`. From the repository root run

```sh
bun install --frozen-lockfile
bun run atlas
```

Set `REACT_APP_DEMO=false` to use the API instead of the read-only preview. The default development URL is http://localhost:3000. Run CourseReview separately using its `docs/usage.md`. The dev server forwards `/api/` to http://127.0.0.1:8000. To change the target, start with `ATLAS_PROXY=http://localhost:8000 bun run atlas`.

Set these values in the frontend's ignored `.env.local` and restart the dev server as needed.

| Variable | Purpose |
| --- | --- |
| REACT_APP_TURNSTILE_SITE_KEY | Public Turnstile site key for the frontend hostname. Required for password and questionnaire sign-in. Keep the secret on Django. |
| REACT_APP_AUTH_OTP_TIMEOUT | OTP lifetime in seconds shown to users. Defaults to 120. Match the Django setting. |
| REACT_APP_API_BASE_URL | Optional API origin without a trailing slash. Leave empty for same-origin requests. |

Configure the SJTU questionnaire return URL to use the frontend's `/callback` with `action`, `account` and `answer_id`. Keep the same browser tab throughout verification. Login, signup and reset use `/login`, `/signup` and `/reset`.

## Build and host

Run `bun run build:atlas` and serve `build-atlas/` at the site root. Forward `/api/*` to CourseReview, preserving the request body, cookies and CSRF headers. Rewrite other non-file paths to `index.html` for direct course links and questionnaire callbacks. Use HTTPS in production. A separate API origin requires compatible CORS, CSRF and cookie settings including frontend access to the CSRF cookie.

The original UW Flow commands `bun start` and `bun run build:vercel` retain their original entry and build directory. Run `make frontend-check` from the repository root for lint, type checks and Jest.

## Smoke checks

- Search by code, change filters, page through results and reload a course URL.
- Check guest access, then sign in and verify scores, reviews, instructor search and voting.
- Submit and delete a review on a disposable course. Upload a syllabus and wait for processing.
- With a staff account, check syllabus download, editing and deletion.
