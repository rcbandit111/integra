import { Link } from 'react-router-dom'

export function HelpCenterPage() {
  return (
    <section className="help-page">
      <div className="page-header">
        <div>
          <h1>Help center</h1>
          <p>How to use the Integra web console.</p>
        </div>
      </div>

      <article className="card">
        <h2>Records</h2>
        <p>
          Use the menu to open Signups, Leads, Clients, Onboarding, Sales requests, Partnership
          requests, or API Keys. Each list has a Search dropdown, a New button for the create form,
          and View, Edit, and Delete on every row.
        </p>
        <ul className="help-list">
          <li>
            <Link to="/signups">Signups</Link>
            <span>Account records from `/web/signups`</span>
          </li>
          <li>
            <Link to="/leads">Leads</Link>
            <span>Lead records from `/web/leads`</span>
          </li>
          <li>
            <Link to="/clients">Clients</Link>
            <span>Client records from `/web/clients`</span>
          </li>
          <li>
            <Link to="/onboardings">Onboarding</Link>
            <span>Onboarding records from `/web/onboardings`</span>
          </li>
          <li>
            <Link to="/sales-requests">Sales requests</Link>
            <span>Inbound sales requests from `/web/sales-requests`</span>
          </li>
          <li>
            <Link to="/partnership-requests">Partnership requests</Link>
            <span>Partner requests from `/web/partnership-requests`</span>
          </li>
          <li>
            <Link to="/api-keys">API Keys</Link>
            <span>API keys from `/web/api-keys`</span>
          </li>
        </ul>
      </article>

      <article className="card">
        <h2>Signups</h2>
        <p>
          Browse and manage signups in the console under{' '}
          <Link to="/signups">Signups</Link> (`/web/signups`). External systems can also create a
          signup through the public API <code>POST /api/signups</code>. Required fields are email,
          password, confirmPassword, firstName, lastName, and company. Optional fields are
          registrationNumber, industry, and country. A successful create returns <code>201</code>{' '}
          with the new signup (password is never returned).
        </p>
        <p>Example request:</p>
        <pre className="help-code">{`curl -X POST 'https://api-keys-integra-be-peters-workspace.light-cloud.io/api/signups' \\
  -H 'Content-Type: application/json' \\
  -H 'Accept: application/json' \\
  -d '{
    "email": "ada.lovelace@example.com",
    "password": "secret123",
    "confirmPassword": "secret123",
    "firstName": "Ada",
    "lastName": "Lovelace",
    "company": "Analytical Engines",
    "registrationNumber": "REG-1",
    "industry": "fintech",
    "country": "UK"
  }'`}</pre>
      </article>

      <article className="card">
        <h2>Profiles</h2>
        <p>
          A profile page shows the record, then Notes and Tasks. Use Active and Archived tabs, and
          Add note or Add task to save a label and body. Refresh, Edit, and Delete stay at the top
          of the page.
        </p>
      </article>

      <article className="card">
        <h2>Overview</h2>
        <p>
          The <Link to="/">Overview</Link> page shows live counts and recent records. Refresh
          reloads those numbers from the Integra web API.
        </p>
      </article>

      <article className="card">
        <h2>Sign-in</h2>
        <p>
          The console uses Auth0. Log in from the sign-in screen; your access token is sent as a
          Bearer header on every API request. Use Log out in the sidebar to end the session.
        </p>
      </article>
    </section>
  )
}
