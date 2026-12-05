# Xiaoshihou (Childhood)

Xiaoshihou is a nostalgia website that archives and shares everyday objects, old games, snacks, and sounds from earlier decades, so they are not forgotten. The project is a **non-profit, public-interest** site. It does not offer payments, tipping, memberships, or goods trading.

**Languages:** [简体中文](README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md)

## Trilingual support

The site supports Simplified Chinese, Traditional Chinese, and English, with locale prefixes `/zh-cn`, `/zh-tw`, and `/en`.

- The root path redirects by Cookie → IP country → `Accept-Language` → Simplified Chinese default.
- Manual language switching stores `xs_locale` in a Cookie for one year.
- Navigation, pages, forms, error messages, and enum labels are trilingual. Seeded item titles and summaries have three languages; body text remains the Chinese original with a notice. User submissions are not auto-translated.
- Terms of Service, Privacy Policy, Community Guidelines, and Copyright Takedown are available in all three languages.
- Implementation details: [docs/i18n.md](docs/i18n.md).

## Current feature scope

- **Browsing**: home page, four category pages, keyword/region/decade search, item detail, public user profile.
- **Content**: item submissions (one cover + up to 6 extra images, pending review), supplements (text + up to 6 images, reviewed), single-level comments (up to 9 images), ratings, favorites.
- **Plaza**: image or text posts, recommended/latest/hottest, likes, favorites, comments, author self-deletion.
- **Accounts**: username registration/login, profile center, bio, avatar, birth-decade badge, contribution level, self-service account deletion.
- **Governance**: in-site reports (posts, items, comments, supplements, users), admin hide/delete/ban, user feedback, admin one-way inbox messages.
- **Sharing**: published items can generate a 1080×1440 share-card PNG; mobile prefers the native share sheet.
- **Admin**: overview, item publish/unpublish/edit/merge, comment management, supplement review, post management, report handling, feedback handling, inbox messages, user bans, admin password change.
- **Content baseline**: 110 seeded items; 95 generated covers are kept in the seed baseline, while the 15 early covers have no same-source backup.

See [docs/FEATURES.md](docs/FEATURES.md) for the per-feature index, code locations, permissions, state machines, tables, migrations, and APIs.

## Tech stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS 4 (`@tailwindcss/turbopack`)
- PostgreSQL + Drizzle ORM / drizzle-kit
- postgres.js connection pool
- Custom server-side sessions (scrypt + HttpOnly Cookie)
- Local image storage (`StorageDriver` abstraction, replaceable with OSS/CDN)
- Zod environment and request validation
- pnpm

## Requirements

- Node.js >= 20.9
- pnpm 10+
- PostgreSQL 16+ (verified locally with PostgreSQL 18)
- Optional: Docker (for the development database in `docker-compose.yml`)

## Local development

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Prepare environment variables:

   ```bash
   cp .env.example .env
   ```

   Update `DATABASE_URL` as needed. Images are stored in `storage/uploads` by default; override with `UPLOAD_DIR`. The directory is git-ignored.

3. Start the database (choose one):

   ```bash
   # Option A: Docker
   docker compose up -d db

   # Option B: local PostgreSQL
   createdb xiaoshihou_dev
   ```

4. Run migrations and seeds:

   ```bash
   pnpm db:migrate
   pnpm db:seed
   pnpm db:seed:content
   ```

   `db:seed` inserts base tags. `db:seed:content` idempotently inserts 110 published items and binds seed covers. `db:seed:demo` is kept only for early demo data.

5. Start the development server:

   ```bash
   pnpm dev
   ```

   Open http://localhost:3000. Health check: http://localhost:3000/api/v1/health.

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm build` | Production build |
| `pnpm start` | Start the production build |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | TypeScript type check |
| `pnpm db:generate` | Generate migrations from the schema |
| `pnpm db:migrate` | Run migrations |
| `pnpm db:seed` | Idempotently insert base tags |
| `pnpm db:seed:content` | Idempotently insert 110 published items and seed covers |
| `pnpm db:seed:demo` | Idempotently insert early demo items (kept for reference) |

## Project structure

```text
app/                 Next.js pages and Route Handlers
  [locale]/          Trilingual pages: zh-cn / zh-tw / en
    admin/           Admin console
    category/        Category pages
    item/            Item detail
    me/              Profile center
    plaza/           Nostalgia plaza
    u/               Public user profiles
  api/v1/            Business APIs
proxy.ts             Locale detection and prefix redirection
components/          Shared UI components
db/
  schema.ts          Drizzle data model
  seed.ts            Base tag seed
  seed-content.ts    Published item seed
  seed-translations.ts Seed title/summary translations
drizzle/             12 migrations (0000–0011)
lib/
  auth/              Password, session, CSRF, form responses
  i18n/              Locale config, server/client lookup, API messages
  legal.ts           Locale-aware legal document reader
  items.ts           Item query layer
  posts.ts           Plaza and hotness
  categories.ts      Categories and trilingual labels
  regions.ts         Regions and trilingual labels
  reports.ts         Report types and reasons
  feedback.ts        Feedback types and statuses
  messages.ts        Inbox messages
  share-card.ts      Share-card data and QR code
  storage.ts         Local storage abstraction
storage/uploads/     Local images (git-ignored)
docs/                Feature index, product/status, i18n, sharing, deployment, legal, risks
```

## Documentation

| Document | Purpose |
| --- | --- |
| [docs/FEATURES.md](docs/FEATURES.md) | Complete feature index and code map |
| [docs/DOC-MAINTENANCE.md](docs/DOC-MAINTENANCE.md) | Documentation update checklist |
| [PRODUCT.md](PRODUCT.md) | Product scope and confirmed decisions |
| [STATUS.md](STATUS.md) | Progress, acceptance, and limitations |
| [docs/i18n.md](docs/i18n.md) | Multilingual mechanism |
| [docs/share-card.md](docs/share-card.md) | Share card |
| [docs/deployment/launch-plan.md](docs/deployment/launch-plan.md) | Deployment plan |
| [docs/legal/](docs/legal/) | Trilingual legal texts |
| [docs/risk/risk-register.md](docs/risk/risk-register.md) | Risk register |

## Known limitations

- No email, password recovery, email verification, or login-device management; `email` is a reserved field.
- Rate limiting is in-process memory; it resets on restart and must move to shared storage for multiple instances.
- Images are stored locally and have no multi-size thumbnails; `storage/uploads` must be synced across deployments or machines.
- Items are not physically deleted; "delete" in report handling actually sets the item offline.
- Reports have no in-site notifications, appeal workflow, or automated review; bans have no expiry.
- Profile lists are not paginated; user submissions are not auto-translated.
- Deployment, OSS/CDN, and Docker have not been verified on real infrastructure.
