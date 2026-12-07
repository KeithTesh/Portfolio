# The Shadow Monarch

Responsive Next.js portfolio and CMS foundation for Keith Mutethia Ndege. Built with TypeScript, Tailwind CSS, React Three Fiber, Prisma 7, and Neon Postgres.

## Local development

1. Install Node.js 22.12 or newer and run `npm ci`.
2. Copy `.env.example` to `.env.local` if configuring variables manually. For a linked Neon branch, use `neon env pull`.
3. Ensure Neon's pooled `DATABASE_URL` and direct `DATABASE_URL_UNPOOLED` connection strings are present.
4. Generate the Prisma client: `npm run db:generate`.
5. Apply migrations after choosing the Neon project/branch: `npm run db:migrate:dev`.
6. Seed the administrator and the existing, factual portfolio projects: `npm run db:seed`.
7. Start the app: `npm run dev`.

The public contact form stores submissions in Neon. Resend notifications are sent when `RESEND_API_KEY` is configured.

## Neon and Prisma

- `DATABASE_URL` must be the pooled Neon URL for application requests.
- `DATABASE_URL_UNPOOLED` must be the direct Neon URL for Prisma migrations.
- `.env.local` is git-ignored; never commit database URLs or credentials.
- `neon.ts` declares Neon Managed Auth and the Data API; `neon deploy` applies this policy and pulls the generated service URLs.
- The app uses Prisma for server-side database access. Neon Auth is configured as the Data API's JWT provider, but it does not replace the separate CMS administrator login.
- Use `npm run db:migrate:dev` for development and `npm run db:migrate` to apply checked-in migrations to a deployment.
- Run `npm run build` to generate Prisma Client and build the app.
- Run `npm run db:seed` to create the sole CMS administrator if missing and seed the existing portfolio projects and social platform choices. Re-running it does not reset an existing administrator password or overwrite edited content.

The initial schema and Control Center migrations are applied to the linked `production` branch. For ongoing development, use a development branch rather than changing the production schema directly.

## GitHub and Vercel

1. This workspace tracks the GitHub repository through `origin/main`; push changes to that remote.
2. Import that GitHub repository in Vercel and keep the default Next.js build settings.
3. Add `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `AUTH_SECRET`, `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ARCJET_KEY`, `NEXT_PUBLIC_SITE_URL`, and `NEXT_PUBLIC_GA_MEASUREMENT_ID` to Vercel's Production and Preview environments. Add Resend variables if email notifications are desired.
4. Apply migrations to the selected Neon branch before serving the first deployment: `npm run db:migrate`.
5. Pushes to GitHub will run the workflow in `.github/workflows/ci.yml`; Vercel can automatically build and deploy the connected repository.

The Neon production branch is linked locally through the git-ignored `.neon` file. A Vercel project still needs to be imported and configured.

## Integrations and production readiness

- **CMS authentication:** `/admin` requires a database-backed admin account and signed, HTTP-only session cookie. Seed the account with `npm run db:seed`; login is rate-limited and the page does not prefill personal credentials. Use a unique admin password with at least 12 characters.
- **Neon Auth and Data API:** Managed Auth is the Data API JWT provider. The current app does not call the Data API or use Neon Auth for CMS login. Authenticated Data API access is restricted to published projects/articles and their public relations; drafts and CMS-only data remain server-side.
- **Resend:** Configure `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, and `CONTACT_TO_EMAIL`.
- **Arcjet:** `ARCJET_KEY` must be an Actor key beginning with `ajkey_`. An Arcjet Project key cannot be used by the SDK. Arcjet Shield, login/contact rate limits, and contact bot detection guard the corresponding handlers.
- **Control Center:** `/admin` includes protected project/article CRUD, media folders and uploads, social drafts and scheduling, contact inbox, content calendar, SEO, site settings, and administrator profile/security. Published database content is served on the public project and article pages.
- **Cloudinary media:** configure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` to enable authenticated uploads and remote deletion. Uploads are limited to supported image, video, and PDF types up to 10 MB.
- **Analytics:** set `NEXT_PUBLIC_GA_MEASUREMENT_ID` to the GA4 Web stream ID (starts with `G-`) to collect page views. Configure `GA4_PROPERTY_ID`, `GOOGLE_SERVICE_ACCOUNT_CLIENT_EMAIL`, and `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY`, and grant that service account Analytics Viewer access, to show reports in the CMS.
- **Social publishing:** drafts and schedule reminders are stored in the CMS. The app does not publish to social networks unless an official platform integration is configured; mark a post published only after publishing it yourself.
- **SEO and site settings:** metadata, search indexing, profile copy, contact details, and social links are managed from the CMS and used by the public site. Apply the checked-in migrations before running the updated app.

Copy `.env.example` to `.env.local` and set your values locally. Use a fresh, unique admin password (at least 12 characters), and do not paste credentials into chat or commit them. Never commit real values.
