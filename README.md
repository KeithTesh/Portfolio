# The Shadow Monarch

Responsive Next.js portfolio and CMS foundation for Keith Mutethia Ndege. Built with TypeScript, Tailwind CSS, React Three Fiber, Prisma 7, and Neon Postgres.

## Local development

1. Install Node.js 22.12 or newer and run `npm ci`.
2. Copy `.env.example` to `.env.local`.
3. Add Neon's pooled `DATABASE_URL` and direct `DATABASE_URL_UNPOOLED` connection strings.
4. Generate the Prisma client: `npm run db:generate`.
5. Apply migrations after choosing the Neon project/branch: `npm run db:migrate:dev`.
6. Start the app: `npm run dev`.

The public contact form stores submissions in Neon. Resend notifications are sent when `RESEND_API_KEY` is configured.

## Neon and Prisma

- `DATABASE_URL` must be the pooled Neon URL for application requests.
- `DATABASE_URL_UNPOOLED` must be the direct Neon URL for Prisma migrations.
- `.env.local` is git-ignored; never commit database URLs or credentials.
- Use `npm run db:migrate:dev` for development and `npm run db:migrate` to apply checked-in migrations to a deployment.
- Run `npm run build` to generate Prisma Client and build the app.
- Run `npm run db:seed` once to create/update the sole CMS administrator from `ADMIN_EMAIL` and `ADMIN_PASSWORD`; passwords are bcrypt-hashed before storage.

An initial schema migration is checked in at `prisma/migrations/20261207110000_init`. Apply it only after confirming the intended Neon branch. For ongoing development, use a development branch rather than changing the production schema directly.

## GitHub and Vercel

1. Create or choose a GitHub repository, then add it as this repository's `origin` and push the `main` branch.
2. Import that GitHub repository in Vercel and keep the default Next.js build settings.
3. Add `DATABASE_URL` and `DATABASE_URL_UNPOOLED` to Vercel's Production and Preview environments. Add Resend variables if email notifications are desired.
4. Apply migrations to the selected Neon branch before serving the first deployment: `npm run db:migrate`.
5. Pushes to GitHub will run the workflow in `.github/workflows/ci.yml`; Vercel can automatically build and deploy the connected repository.

No GitHub remote, Neon project, or Vercel project has been linked yet. Those require choosing the target repository/database and signing in to the respective accounts.

## Integrations and production readiness

- **CMS authentication:** `/admin` requires a database-backed admin account and signed, HTTP-only session cookie. Seed the account with `npm run db:seed`; login is rate-limited and the page does not prefill personal credentials. Use a unique admin password with at least 12 characters.
- **Resend:** Configure `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, and `CONTACT_TO_EMAIL`.
- **Arcjet:** `ARCJET_KEY` must be an Actor key beginning with `ajkey_`. An Arcjet Project key cannot be used by the SDK. Arcjet Shield, login/contact rate limits, and contact bot detection guard the corresponding handlers.
- **Media storage and analytics:** schema foundations exist; a Cloudinary/UploadThing provider and analytics service still need configuration.

Copy `.env.example` to `.env.local` and set your values locally. Use a fresh, unique admin password (at least 12 characters), and do not paste credentials into chat or commit them. Never commit real values.
