# Integra frontend

React 19 console for the Integra service `/web` endpoints.

## Pages

- `/` overview with live counts
- `/signups` list of signups; `/signups/new` create form; `/signups/:id/edit` edit form
- `/leads` list of leads; `/leads/new` create form; `/leads/:id/edit` edit form
- `/sales-requests` list of sales requests; `/sales-requests/new` create form; `/sales-requests/:id/edit` edit form
- `/partnership-requests` list of partnership requests; `/partnership-requests/new` create form; `/partnership-requests/:id/edit` edit form
- `/help` Help center with console usage notes
- Detail pages load and display a single record, with Refresh, Edit, and Delete actions
- Profile pages include a Notes section below the record, with Active and Archived tabs and an Add note dialog for a label and body
- Profile pages include a Tasks section below Notes, with Active and Archived tabs and an Add task dialog for a label and body

## Run

Start the backend on port `8080`, then:

```bash
npm install
npm run dev
```

Set the backend host or origin in `src/config.ts`. All API requests go to `backendUrl`. The Vite dev server, preview, and Docker image proxy `/web` to that URL.

```bash
npm run build
npm run preview
```

## Docker

```bash
docker build -t integra-frontend .
docker run --rm -p 8081:80 --add-host=host.docker.internal:host-gateway integra-frontend
```

The image serves the built app on port `80` and proxies `/web` to `backendUrl` from `src/config.ts`. Override the proxy target with `-e API_UPSTREAM=...` if needed. When the configured host is `localhost`, Docker rewrites it to `host.docker.internal`.
