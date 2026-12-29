# Integra frontend

React 19 console for the Integra service `/web` endpoints.

## Pages

- `/` overview with live counts
- `/signups` list of signups; `/signups/new` create form; `/signups/:id/edit` edit form
- `/leads` list of leads; `/leads/new` create form; `/leads/:id/edit` edit form
- `/clients` list of clients; `/clients/new` create form; `/clients/:id/edit` edit form
- `/onboardings` list of onboarding records; `/onboardings/new` create form; `/onboardings/:id/edit` edit form
- `/sales-requests` list of sales requests; `/sales-requests/new` create form; `/sales-requests/:id/edit` edit form
- `/partnership-requests` list of partnership requests; `/partnership-requests/new` create form; `/partnership-requests/:id/edit` edit form
- `/api-keys` list of API keys; `/api-keys/new` create form; `/api-keys/:id/edit` edit form
- `/help` Help center with console usage notes
- Detail pages load and display a single record, with Refresh, Edit, and Delete actions
- Profile pages include a Notes section below the record, with Active and Archived tabs and an Add note dialog for a label and body
- Profile pages include a Tasks section below Notes, with Active and Archived tabs and an Add task dialog for a label and body

## Auth0

The console requires Auth0 login. Configure domain, client ID, audience, and redirect URI in
`src/apiBaseUrl.ts`. In Auth0, add `AUTH0_REDIRECT_URI` to Allowed Callback URLs, Logout URLs,
and Web Origins; authorize the SPA for the API; enable Refresh Token Rotation. API requests send
`Authorization: Bearer <access_token>`.

## Run

Start the backend on port `8080`, then:

```bash
npm install
npm run dev
```


Set the backend origin in `src/apiBaseUrl.ts`. All API requests go directly to `apiBaseUrl`. The backend must allow CORS for the frontend origin.

```bash
npm run build
npm run preview
```

## Docker

```bash
docker build -t integra-frontend .
docker run --rm -p 8081:80 --add-host=host.docker.internal:host-gateway integra-frontend
```

The image serves the built app on port `80` and proxies `/web` to `apiBaseUrl` from `src/apiBaseUrl.ts`. Override the proxy target with `-e API_UPSTREAM=...` if needed. When the configured host is `localhost`, Docker rewrites it to `host.docker.internal`.
