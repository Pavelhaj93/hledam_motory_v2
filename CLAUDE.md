# hledammotory.cz — Next.js + Sanity

Czech marketplace/catalog for motors and engine parts. Live site: https://www.hledammotory.cz
(cs). The Austrian version (de-AT) moves to its own domain https://motorfinden.at.

## Structure

npm workspaces monorepo:

- `frontend/` — Next.js 15.5 App Router, React 19, Tailwind CSS v4, next-intl (Czech primary),
  next-sanity, shadcn-style components (Radix + cva), sonner, embla-carousel, nodemailer.
- `studio/` — Sanity Studio v6.1.

## Commands (run from repo root)

| Command | What it does |
|---|---|
| `npm install` | Install all workspaces |
| `npm run dev` | Frontend + Studio in parallel |
| `npm run lint` | Next.js lint (frontend) |
| `npm run type-check` | `tsc --noEmit` in all workspaces |
| `npm run typegen --workspace=frontend` | Sanity TypeGen (also runs automatically as `prebuild`) |
| `npm run build --workspace=frontend` | Production build (runs typegen first) |

## Domains (cs ↔ de-AT)

- One Vercel deployment serves both markets. `NEXT_PUBLIC_I18N_DOMAINS=true` (Vercel Production
  only) turns on next-intl `domains`: cs on www.hledammotory.cz, de-AT unprefixed on motorfinden.at.
  Without it (localhost, previews) de-AT stays under `/at` on one host.
- `frontend/app/lib/i18n.ts` is the single source of truth: `siteUrlFor`, `absoluteUrl`,
  `localePrefix`, `localeForHost`, and per-market `contactEmail` / `brandName` / `logoSrc`
  (Motorfinden branding is also tied to the flag). Build cross-domain URLs (hreflang, sitemap,
  JSON-LD) only through `absoluteUrl` and catalog paths only through `categoryPath()`.
- `sitemap.xml` and `robots.txt` are host-aware. 301s for `hledammotory.cz/at/*` → motorfinden.at
  and for the old agency `.php` pages live in `frontend/next.config.ts`.
- Test the domain mode locally: `NEXT_PUBLIC_I18N_DOMAINS=true` build + `next start`, then
  `curl -H "Host: motorfinden.at" localhost:3000/...`.

## Caching

- Pages are prerendered (`generateStaticParams` on the layout, details, CMS pages and brand pages)
  and served from the Vercel cache (`x-nextjs-prerender: 1`, `x-vercel-cache: HIT`).
- `sanityFetch` from `defineLive` caches data with `revalidate: false` in production and tags every
  fetch with `sanity`. The Vercel data cache survives redeploys.
- `<SanityLive />` revalidates only while a visitor has the site open; it does not catch up on
  changes made while nobody was on the site.
- `/api/revalidate` covers that gap: a Sanity GROQ webhook (sanity.io/manage → API → Webhooks,
  published documents only) calls it on create/update/delete and it runs `revalidateTag('sanity')`
  for both domains. Signed with `SANITY_REVALIDATE_SECRET` (Vercel env + webhook secret).
- Stuck content as a last resort: `npx vercel@latest cache invalidate --tag _N_T_/layout --project
  hledam-motory-v2-frontend --scope pavelhaj93s-projects` (purges every page, verified 2026-12-21).

## Rules

- **Always** run `npm run typegen --workspace=frontend` after changing Sanity schemas or GROQ
  queries, and commit the regenerated types.
- Use `defineQuery` for GROQ queries; never use loose `any` for Sanity content.
- Never read, modify, or commit `.env*` files; secrets come from environment variables only.
- Do not modify `studio/sanity.config.ts` or delete schema definition files unless a ticket
  explicitly asks for it.
- All UI copy is Czech — keep new user-facing strings in Czech and route them through next-intl.
- Before opening a PR: `npm run lint`, `npm run type-check`, and
  `npm run build --workspace=frontend` must all pass.

## Design system

Source of truth is `frontend/app/globals.css` (Tailwind v4 `@theme`). `tailwind.config.ts` is
not loaded (no `@config`), so ignore its palette.

- **Brand red:** stock Tailwind red scale. `red-600` (#e7000b) is used for links, prices, the
  header border and badges; `red-700`/`red-800` for gradient heroes and CTA banners;
  `red-50`/`red-100` for tinted boxes. Primary button = `--primary` rgb(237,4,0).
- **Grays:** custom scale in `@theme`. Page background `gray-50` #f6f6f8, footer `gray-800`
  #252837, body text `gray-600` #515870, headings `gray-900` #1b1d27.
- **Type:** Inter only (400–800). Radius base 10px: buttons/inputs `rounded-md`, cards
  `rounded-xl`, CTA banners `rounded-2xl`, pills `rounded-full`.
- **Logos:** `frontend/public/images/logo.png` (cs), `logo-motorfinden.png` (de-AT).
- **Content facts:** operator is **Neuro s.r.o.**, DIČ CZ19679041, Prachnerova 642/10, Praha 5;
  info@hledammotory.cz, +420 724 704 764. UI copy in Czech (cs) / German (de-AT).
- **Baseline canvas** of the current site (desktop 1440 + mobile 390, all templates + states):
  [Hledám motory: current site](https://claude.ai/artifact/U9BCiLh18H5brvMjn8fSvr)

## Automation conventions (AI agents)

This repo is worked on by scheduled Claude Code agents (see `.claude/agents/`):

- Work branches are named `claude/issue-<number>`; never push directly to `main`.
- GitHub Issues are the ticket queue. Label lifecycle:
  `ai-proposal` (analyst suggestion) → `approved` (human green-light) →
  `ai-in-progress` (being implemented) → closed by merged PR.
- A closed issue that never got the `approved` label was declined — do not re-propose it.
- One PR per issue, PR body must contain `Closes #<number>`.
