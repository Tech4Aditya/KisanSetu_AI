# Public showcase deployment — AGILE / KisanSetu

This setup uses Vercel for Next.js, Render for FastAPI and managed PostgreSQL (Neon or Render).

## 1. Deploy PostgreSQL

Create a managed PostgreSQL database. Copy its connection string into the backend `DATABASE_URL` secret. Ensure the URL uses the SQLAlchemy-compatible `postgresql+psycopg://` scheme.

## 2. Deploy the backend on Render

Create a Web Service from the repository:
- Root directory: `backend`
- Runtime: Docker
- Health check path: `/health`
- Exposed port: `8000`

Set these environment variables in Render:

```text
ENVIRONMENT=production
DATABASE_URL=postgresql+psycopg://...managed-db...
JWT_SECRET=<at-least-32-random-characters>
TOKEN_EXPIRE_MINUTES=10080
CORS_ORIGINS=https://<your-vercel-project>.vercel.app
DATA_GOV_IN_API_KEY=<optional-data-gov-in-key>
```

Generate the JWT secret locally with `python -c "import secrets; print(secrets.token_urlsafe(48))"`. Never commit it. Confirm `https://<backend-host>/health` returns a healthy status.

## 3. Deploy the frontend on Vercel

Import the GitHub repository into Vercel:
- Framework preset: Next.js
- Root directory: `frontend`
- Build command: `npm run build`
- Install command: `npm install`

Set this environment variable:

```text
NEXT_PUBLIC_API_URL=https://<your-render-backend-host>
```

Deploy. `NEXT_PUBLIC_*` values are embedded into the browser bundle at build time; redeploy after changing this value.

## 4. Update CORS

After Vercel assigns the final domain, update backend `CORS_ORIGINS` to the exact origin, e.g. `https://kisansetu-agile.vercel.app`. Do not use `*` as a production shortcut. Redeploy the backend.

## 5. Smoke-test before sharing

1. Open the public frontend over HTTPS.
2. Register a test account and save a farm profile.
3. Register a second account in a private browser window; verify it cannot retrieve or update the first account's farm profile.
4. Test crop planner, fertilizer overview, simulator, schemes, assistant and weather.
5. Confirm there are no CORS or mixed-content errors.
6. If mandi data is enabled, test `/api/v1/market/mandi?state=Uttar%20Pradesh&commodity=Wheat` and inspect the returned market/date/variety fields.

## Deployment caveats

- This is a hackathon/MVP showcase. It has not had a penetration test or independent security audit.
- The frontend currently keeps the bearer token in local storage. Move to secure HttpOnly cookies before handling sensitive personal or financial data.
- Add rate limiting, email verification, password reset, account deletion, database migrations (Alembic), backups/restore drills, monitoring and privacy/consent workflows before production use.
- Crop/nutrient catalogues remain illustrative until replaced with reviewed, cited datasets.
- Live mandi API availability, query limits and field coverage depend on data.gov.in. The endpoint returns 503 when no API key is configured.
