# Next.js + Sanity template

A block-based website scaffold: Next.js 16 (App Router, React 19, Tailwind v4)
in `app/`, a Sanity studio in `studio/`.

Editors build pages by stacking blocks in the studio; the front end renders
whatever they stacked. There are no per-page route files — add a page in the
studio and it is live.

## What's in it

- **Page builder** — ten blocks, each one CMS-editable, composable in any order
- **Three pages to start from** — a home page, a content page (`/about`) and a
  working contact page
- **SEO** — per-page meta title, description, OG image and `noindex`, driven
  from the CMS with sensible site-wide fallbacks
- **Redirects** — managed in the studio, 301 by default, 302/307/308 per redirect
- **Theming** — one `@theme` block controls every colour, font and spacing token
- **Generated sitemap and robots.txt** — driven by the CMS, nothing to maintain
- **Structured data** — one schema.org graph per page, checked by a script
- **Forms** — CMS-authored, one page or several steps, mailed and spam-gated
- **Media library** — a studio panel listing every upload, with search,
  usage per file and a delete button for the ones nothing points at
- **Analytics** — GTM and the Meta pixel, both off until you set an id
- **Everything in the CMS** — pages, menus and the site's own details, with
  code-level defaults behind every field
- **Seeding** — one command fills a fresh Sanity project with working content

## Setup

You need a Sanity project. Create one at [sanity.io/manage](https://www.sanity.io/manage)
(free tier is fine) and note its project id.

```bash
# 1. Initiate Openwolf (if you want to use this)
npx openwolf init (or openwolf init)
npx openwolf dashboard (or openwolf dashboard)

# 1. Studio
cd studio
cp .env.example .env          # fill in SANITY_STUDIO_PROJECT_ID
npm install
npm run dev                   # http://localhost:3333

# 2. App
cd ../app
cp .env.example .env          # same project id, plus a write token for seeding
npm install
npm run seed                  # site details, forms, the pages and the menus
npm run dev                   # http://localhost:3000
```

The write token for `npm run seed` comes from **sanity.io/manage → API →
Tokens**, with Editor rights. It is only used by the seed script, never at
runtime.

Without a `.env`, the app fails fast with a message telling you which variable
is missing.

## Making it yours

### Colours and fonts

Everything visual is defined in one place: the `@theme` block at the top of
**`app/src/app/globals.css`**. It ships as neutral Tailwind slate so a fresh
project looks like plain Tailwind rather than someone else's brand.

Colours are named by **role**, not by hue, so a dark or colourful brand drops in
without renaming anything:

| Token                                            | Used for                                |
| ------------------------------------------------ | --------------------------------------- |
| `surface`, `surface-alt`                         | page and panel backgrounds              |
| `fg`, `muted`, `subtle`                          | text, in descending emphasis            |
| `inverse`, `inverse-fg`                          | dark bands and the text on them         |
| `accent`, `accent-deep`                          | soft fills, tags, quiet highlights      |
| `accent-strong`                                  | links, focus rings, the one loud colour |
| `danger`                                         | form errors                             |
| `brand`, `brand-hover`, `brand-deep`, `brand-fg` | primary buttons and the loudest UI      |

No component references a raw colour, so editing those values recolours the
whole site. There is no `tailwind.config.ts` — Tailwind v4 puts the theme in
CSS, and `@theme` turns each token into utilities automatically
(`--color-accent` gives you `bg-accent`, `text-accent`, `border-accent`).

**Fonts** are the two `next/font` imports at the top of
`app/src/app/layout.tsx`. Swap the families, keep the `variable` names
(`--font-display-src`, `--font-sans-src`), and the theme picks them up.

The same block also holds spacing (`--spacing-section`, `--spacing-wrap`),
breakpoints, radii, shadows and animations. The breakpoints deliberately differ
from Tailwind's defaults — the layouts are built against them, so change with
care.

### Site details

Company name, description, phone, email, address, language and footer badges
live in the CMS, as the **Site information** singleton at the top of the
studio's menu. They drive the header, the footer, the page title template and
the structured data.

`app/src/lib/site.ts` holds the defaults for all of it, and does the same two
jobs `demo-content.ts` does for blocks: it is what the front end falls back to
when a field is empty **or the CMS is unreachable**, *and* it is what
`npm run seed:site` pushes into Sanity. Replace the constants once and both
sides move together.

Read the resolved values with `getSiteInformation()`
(`app/src/sanity/site-information.ts`) — never `SITE_DEFAULTS` directly in a
component, or an editor's change will not show up there. It is wrapped in
React's `cache`, so the layout, the metadata and the page routes share one
request.

One detail stays in code: **`SITE_URL`**, from `NEXT_PUBLIC_SITE_URL`. It
differs per deploy, and `metadataBase`, `robots.txt` and the structured data all
need it before — or without — a CMS round trip.

### Copy

`app/src/lib/demo-content.ts` holds the demo copy for every block, and it does
two jobs at once: it is what a block falls back to when the CMS has not supplied
a field, **and** it is what `npm run seed` pushes into Sanity. Replace the
strings there and both sides move together.

The copy is written for an invented studio ("Fieldnote") so that a seeded site
reads like a real site instead of a page of lorem ipsum — it is easier to judge
spacing and hierarchy against sentences of realistic length. It is still filler:
replace it, along with the matching details in `app/src/lib/site.ts`.

## The blocks

| Block        | What it is                                       |
| ------------ | ------------------------------------------------ |
| `hero`       | Full-bleed opener with a cycling image and badge |
| `pageHero`   | Shorter opener for inner pages, with breadcrumb  |
| `intro`      | Text and image with a stat row                   |
| `services`   | Three cards plus an optional dark highlight band |
| `mediaText`  | Text column beside a supporting photo            |
| `benefits`   | Icon list beside an image                        |
| `steps`      | Numbered process with a sticky image             |
| `faqs`       | Accordion, fed by reusable FAQ documents         |
| `contactForm`| A form from Forms, with a contact panel beside it |
| `crossLinks` | Two cards pointing at related pages              |
| `ctaBand`    | Closing call to action over a photo              |

## Adding a block

Four touchpoints, in this order:

1. **`studio/schemaTypes/blocks/<name>Type.ts`** — define the fields
2. **`studio/schemaTypes/index.ts`** and **`pageBuilderType.ts`** — register it
   so editors can insert it
3. **`app/src/sanity/queries.ts`** — project any link or reference fields inside
   `PAGE_QUERY`; a link you forget here arrives as an unresolved reference, and
   a nested one (inside an object, as on `contactForm`'s panel) needs its own
   branch
4. **`app/src/components/PageBuilder.tsx`** — add a `case`, and the component in
   `app/src/components/blocks/`
5. **`npm run typegen`** — regenerate the types for the new fields (see
   [Types](#types))

Give the component optional props with defaults from `demo-content.ts` and it
renders before an editor has filled anything in. Unknown block types log a
warning and render nothing, so a half-built block never breaks a page.

## Types

The schema is the source of truth for types, not a second set of hand-written
interfaces. `npm run typegen` extracts the studio schema and runs Sanity
TypeGen over the GROQ in `app/src/sanity/queries.ts`:

```bash
cd app && npm run typegen     # or: cd studio && npm run typegen
```

Two files are written, both committed so a fresh clone type-checks without
running anything:

- **`app/src/sanity/schema.json`** — the extracted studio schema
- **`app/src/sanity/sanity.types.ts`** — a type per document and object, a
  `<NAME>_QUERY_RESULT` type per `defineQuery`, and a `@sanity/client` module
  augmentation that maps each query string to its result

That augmentation is what makes `client.fetch(PAGE_QUERY, { slug })` return
`PAGE_QUERY_RESULT` on its own — no generic to pass, and no type to keep in
sync by hand. Import the result types directly where you need to name one:

```ts
import type { PAGE_QUERY_RESULT } from '@/sanity/sanity.types';
```

The command runs from the studio, because the Sanity CLI needs a studio project
root, but everything it reads and writes lives in the app — that mapping is the
`typegen` block in `studio/sanity.cli.ts`. The app's `npm run typegen` is a
thin delegate to it, so either directory works.

Rerun it whenever you change a schema type or a query; the generated types go
stale silently otherwise. Extraction loads `studio/sanity.config.ts`, so
`studio/.env` needs `SANITY_STUDIO_PROJECT_ID` — no network call is made, and
nothing about your project ends up in the generated files.

## SEO

Every `page` document has an `seo` object: meta title, description, OG image
and a `noindex` toggle. `app/src/sanity/metadata.ts` maps it onto Next's
`Metadata`, and anything left empty falls back to the site defaults in
`layout.tsx`.

One trap worth knowing, because it is easy to reintroduce: **Next merges
metadata by key presence, not by value.** Returning `{ title: undefined }`
deletes the parent title rather than inheriting it. That is why every optional
key in `metadata.ts` is added with a conditional spread and is simply absent
when the CMS field is empty. Keep that pattern when adding fields.

Set `NEXT_PUBLIC_SITE_URL` in production — it is what turns relative OG image
paths into the absolute URLs social platforms require, and it is the origin the
sitemap and `robots.txt` are built from.

### Structured data

Every page carries a schema.org JSON-LD graph, built in
`app/src/lib/json-ld.ts` and rendered by `app/src/components/JsonLd.tsx`.

It is **one graph per page**, with `@id`s pointing at each other, rather than
separate blocks repeating the same facts:

- `#organization` and `#website` are on every page — the layout renders them
  from the **Site information** singleton, including its social links
  (`sameAs`), with `src/lib/site.ts` as the fallback behind every field
- each page adds a `WebPage` with its title, description and OG image
- a page with an `faqs` block is *also* an `FAQPage`, on the same node — two
  nodes for one URL would claim two pages that do not exist
- a `pageHero` block's breadcrumb label becomes a `BreadcrumbList`, so the
  structured data matches the breadcrumb the visitor actually sees

Two rules are load-bearing and easy to undo by accident:

- **Empty in means absent out.** `prune` drops nulls, blank strings and empty
  arrays, so a half-filled document never emits `"telephone": null`.
- **One path to any node.** The page node deliberately has no `about` pointing
  back at the organisation: it is already reachable via
  `isPartOf` → `WebSite` → `publisher`, and a second path makes validators fill
  that node in twice, along with anything attached to it (a rating, say). Adding
  a second reference is exactly what Google reports as duplicate rich results.

```bash
npm run check:jsonld npm run check:form    # asserts both rules, plus the shapes above
```

That script is pure — no Sanity, no React, no `.env` — so it runs on a fresh
clone in about a second and fails loudly when a shape changes. Structured data is invisible in the browser;
without something like this you find out weeks later, from Search Console.

To make the company something more specific than a generic `Organization`
(`LocalBusiness`, `Restaurant`, `RealEstateAgent`, …), change the one `@type` in
`organizationJsonLd` — the sub-types add opening hours, price range and the rest.

### Sitemap and robots.txt

`/sitemap.xml` and `/robots.txt` are generated, not files you maintain:

- **`app/src/app/sitemap.ts`** lists every published page straight from the CMS,
  using each document's `_updatedAt` as `lastModified`. There are no per-page
  route files to keep in sync — publish a page in the studio and it is in the
  sitemap. The home page comes back with the slug `home` and is mapped to `/`
  by `pathForSlug` in `src/lib/links.ts`, the same helper that resolves links.
- **`app/src/app/robots.ts`** allows everything except `/api/` and points at the
  sitemap.

Both are absolute-URL routes, so they need `NEXT_PUBLIC_SITE_URL`; without it
they fall back to `http://localhost:3000`, which is fine in development and
wrong everywhere else.

### Redirects

**Redirects** in the studio sends an old path to a page on this site or to a
full URL. Each one has a type: 301 (permanent, the default), 302, 307 or 308.
A redirect wins from a page with the same path.

`app/next.config.ts` reads them once per build, so they cost nothing per request
but **a change only goes live with the next deploy**. To deploy automatically,
create a deploy/build hook at your host (Vercel, Netlify) and add a second
webhook in sanity.io/manage -> API -> Webhooks: the hook's URL, dataset
`production`, trigger on create/update/delete, filter `_type == "redirect"`,
method POST. Locally, restart `npm run dev`. If Sanity cannot be reached the
build fails, rather than shipping without the redirects.

## Forms

Forms are authored in the studio and rendered by one component, so adding a
field is an editor's job, not a deploy.

- **Forms** (a document) — the fields, the button labels, the confirmation, and
  where the answers are mailed. Switch **Type** to *In steps* and the same
  fields spread over several steps with a progress bar and per-step validation.
- **Form settings** (a singleton) — the shared mail settings, the mail's logo
  and colours, and the spam check (off, reCAPTCHA or Turnstile).
- **`contactForm`** (a block) — drops a form onto a page, with the surrounding
  copy and an optional contact panel beside it. The form is a *reference*, so
  the same one can appear on several pages and its fields live in one place.

```bash
npm run seed:forms      # form settings + a working contact form
npm run seed:contact    # /contact, the page that renders it
npm run check:form      # assertions over the layout and the allow-list
```

`seed:forms` writes the form document and the shared settings; `seed:contact`
writes the page that references it, and `seed:nav` points the Contact menu
items at that page. Run in that order, or let `npm run seed` do it for you.

### How a submission travels

1. `FormRenderer` posts the whole form — every step at once — to
   `/api/submit-form`.
2. The route re-fetches the form document. **That document is the allow-list**:
   a key the browser posts that the form does not declare never reaches the
   mail. `npm run check:form` asserts that the query and the renderer agree,
   because if they drift the form quietly stops recording answers.
3. Answers are rendered into an HTML + plain-text mail (`src/lib/form-mail.ts`)
   and sent through Mailjet, Resend or the client's own SMTP server (Form settings →
   Mail provider). `src/lib/mail.ts` is the only provider-specific file:
   `resolveMailSettings` picks the provider and credentials, `sendMail` sends.

### Field types and layout

Text, e-mail, phone, URL, textarea, dropdown, radio, checkboxes, file upload
and hidden. Every field has a width: **two consecutive half-width fields share
a row**, everything else gets its own.

A **hidden** field carries context the visitor never types. Its value may
contain `{{token}}` placeholders, filled from what the page passes as
`context` — the starter passes `{{path}}`, so the mail says which page the form
was sent from. An unknown token is sent empty rather than leaking the raw
`{{…}}`.

### Mail and spam settings

The credentials belong in `app/.env`, not in the CMS — a Sanity dataset is
readable by anyone who knows the project id. The route prefers the environment
and falls back to Form settings, which is convenient locally and wrong in
production:

```bash
MAIL_PROVIDER=          # mailjet | resend | smtp — overrides Form settings
MAILJET_API_KEY=        MAILJET_API_SECRET=
RESEND_API_KEY=
SMTP_HOST=              SMTP_PORT=          SMTP_SECURITY=   # starttls | ssl | none
SMTP_USER=              SMTP_PASSWORD=
MAIL_FROM_EMAIL=        CONTACT_ADMIN_EMAIL=
MAIL_TEST_SECRET=       # guards /api/test-mail
RECAPTCHA_SECRET_KEY=   # only when reCAPTCHA is the spam check
TURNSTILE_SECRET_KEY=   # only when Turnstile is the spam check
```

**Send test mail.** Form settings → Mail has a panel that sends one mail with
the *published* settings through `POST /api/test-mail`, and shows the
provider's error verbatim when it fails ("Invalid login", "Sender not
validated", …). The route refuses everything unless `MAIL_TEST_SECRET` is set
on the app — otherwise it would be an open relay — and the editor pastes that
secret into the panel once; it is kept in the browser's localStorage, never in
the dataset or the studio bundle. The panel posts to `SANITY_STUDIO_SITE_URL`
(studio `.env`), or to an address the editor types in the panel.

The spam check is off by default, and while it is off **no third-party script
is loaded** — same stance as the analytics tags. Pick Google reCAPTCHA v2 or
Cloudflare Turnstile in Form settings → Spam, put that provider's site key
there (it is public and ships in the page) and its secret in `.env`. Even when
on, the script is only fetched on a page with a form, once the visitor scrolls
near it.

A bad or missing token is a rejected submission. Only when the provider itself
cannot be reached does a submission go through, mailed with an
`[Unverified]` subject so it can be filtered. The route asks the provider even
when the browser sent no token, so a bot cannot fake an outage.

Uploads are capped at 5 MB and travel as mail attachments; nothing is stored.

## Media library

Sanity's own asset browser only opens from an image or file field on a document.
So by default there is no way to see *what* is in the media library, let alone
to throw away something nothing uses any more. The **Media** panel in the
studio's left-hand menu fills that gap.

`studio/structure.ts` hangs it as `S.component(MediaLibrary)` between FAQs and
Forms — an entry of its own, not a document type. The code is three files, no
plugin and no extra dependency:

| File                       | What is in it                                             |
| -------------------------- | --------------------------------------------------------- |
| `studio/tools/MediaTool.tsx`   | the panel: grid, search, detail column, upload, delete |
| `studio/tools/mediaData.ts`    | the GROQ queries, the types and the formatting helpers |
| `studio/tools/mediaStyles.ts`  | inline styles, on top of `tools/panelStyles.ts`        |

### What it does

- **Overview** — every `sanity.imageAsset` and `sanity.fileAsset` document,
  newest first, as thumbnails with a name and a file size. Files nothing uses
  are labelled *unused*. The grid renders 60 cards at a time, with a *show more*
  underneath.
- **Search** — on filename, title, alt text, description, extension and mime
  type. Every word has to match, so "garden jpg" finds `back-garden.jpg` but not
  `garden.png`. Beside it, a filter for images / files / unused.
- **Detail** — click a file for its filename, title, alt text, description,
  kind, mime type, dimensions, size, upload and update date, the document id and
  a link to the original. Under that, the documents that use it, each one a link
  that opens the document.
- **Adding** — the button, or drag onto the area at the top. Several files at
  once is fine; images go to Sanity as an `image` asset, everything else (a pdf,
  say) as a `file` asset.
- **Deleting** — only when no document references the file. The button is not
  there for a file that is in use, and there is a confirmation step. Deleting is
  permanent; Sanity has no trash for assets.

### What "in use" means

At least one document references the file — `references($id)`. That **includes
drafts**: a photo that only appears in an unpublished draft is in use, and
rightly so, because Sanity refuses to delete such an asset itself. In the detail
column a draft and its published version are shown as one document (marked
*draft* when only a draft exists).

The overview shows a yes/no label rather than a count: `references()` counts the
draft pair twice, so a number there would not match the list in the detail
column.

### How it loads: two stages

Working out where a file is used is the expensive part — it has to walk the
whole dataset per file. So it does not stand in the way:

1. `ASSETS_QUERY` fetches the list (only the fields a card and the search box
   need; not `metadata`, which carries a base64 LQIP and a colour palette per
   image). The grid is on screen with that.
2. `USAGE_QUERY` runs *alongside* it and returns only the *ids* of files
   something points at:
   `*[_type in $types && defined(*[references(^._id)][0])]._id`.
   `defined(…[0])` only has to search until the first hit instead of counting
   every reference, and the answer is a list of strings rather than an extra
   field on every file.

While step 2 runs the cards show no label and the *unused* filter is disabled.
If step 2 fails, the labels stay away and the rest keeps working — the detail
panel does its own check when a file is opened, and *that* is the count the
delete button goes by.

Search and filter happen in the browser, over the list already fetched: no round
trip to Sanity per keystroke.

### Worth knowing

- Counting usage is still work for the server, even in two stages. With
  thousands of assets the *unused* label can appear a couple of seconds after
  the grid. That is by design; there is nothing to wait for.
- Permissions follow the logged-in editor: `useClient()` uses their session.
  Anyone who may not delete assets in Sanity sees the API's error here.
- `typeLabel()` in `mediaData.ts` maps document types to the names editors know
  them by. A type that is not in the map falls back to its raw name, so adding a
  document type only needs a line there when the raw name would confuse someone.

## Analytics

`app/src/components/TrackingScripts.tsx` carries Google Tag Manager and the
Meta (Facebook) pixel. Both are opt-in and off by default — a fresh clone loads
no third-party scripts at all. Set either id in `app/.env` to turn one on:

```bash
NEXT_PUBLIC_GOOGLE_TAG_MANAGER_ID=GTM-XXXXXXX
NEXT_PUBLIC_FACEBOOK_PIXEL_ID=123456789012345
```

The component has two halves, both already wired into `app/src/app/layout.tsx`:
`TrackingScriptsHead` in `<head>` for the loaders, and `TrackingScriptsBody` as
the first element inside `<body>` for the `<noscript>` fallbacks — that
placement is what the vendors specify, and a `<noscript>` in `<head>` is
invalid.

The snippets are kept verbatim as the vendors publish them, which is why they
are injected as inline strings; the only interpolated value is the id itself.
Adding another tag means another `env` entry and another conditional block.

**Consent:** the tags load as soon as the page does. If you need a cookie
banner, gate GTM behind it and let GTM's own consent mode handle the rest —
there is no consent layer in here.

## Error tracking (Sentry)

Off by default. A fresh clone loads no Sentry code at all — not in the browser
bundle, not on the server, and `next.config.ts` skips the build plugin. One
variable turns the whole thing on:

```bash
NEXT_PUBLIC_SENTRY_DSN=https://<key>@<org>.ingest.de.sentry.io/<project>
```

The DSN is the master switch. Every entry point checks it before importing
`@sentry/nextjs`, and in the browser the import is dynamic, so without a DSN
the Sentry chunk is never fetched.

Three more, all optional:

| Variable | When | What |
| --- | --- | --- |
| `NEXT_PUBLIC_SENTRY_TRACES_SAMPLE_RATE` | runtime | Share of transactions traced, 0-1. Defaults to `0.1`; raise it temporarily when debugging performance |
| `SENTRY_ORG` / `SENTRY_PROJECT` | build | Slugs from the Sentry URL, for source-map upload |
| `SENTRY_AUTH_TOKEN` | build | Token with `project:releases`. Without it the build works, it just skips the upload and stack traces stay minified |
| `SENTRY_TEST_SECRET` | runtime | Unlocks `/sentry-test?secret=…`. Unset, the test page and route are 404 |

The pieces:

```
app/sentry.options.ts          shared Sentry.init options + the DSN switch
app/sentry.server.config.ts    node runtime init
app/sentry.edge.config.ts      edge runtime init
app/src/instrumentation.ts         loads those two, and onRequestError
app/src/instrumentation-client.ts  browser init, dynamically imported
app/src/app/global-error.tsx       last-resort boundary, reports the error
app/src/app/sentry-test/page.tsx   test page: throws a client and a server error
app/src/app/api/sentry-test/route.ts  always throws, for the server test
app/src/lib/sentry-test.ts         SENTRY_TEST_SECRET check for both
app/next.config.ts             withSentryConfig, only when a DSN is set
```

Two settings in `next.config.ts` worth knowing about:

- **No `tunnelRoute`**: routing browser reports through the app gets them past
  ad-blockers, but every report becomes a function call on the host. Left off
  to keep usage down.
- **`widenClientFileUpload: false`** — turning it on roughly doubles
  source-map upload size and build memory, which OOM-kills small build servers.
  Turn it on only if you have the headroom.

To check the connection after a deploy, set `SENTRY_TEST_SECRET` (server-only,
a long random string), open **`/sentry-test?secret=<that value>`** and press
both buttons. Each one raises an error that should show up in Sentry → Issues
within a minute, named "Sentry test: client error" and "Sentry test: server
error". Without the env var, or with the wrong secret, the page and its API
route answer 404. The page is also noindex/nofollow and not in the sitemap.

In CI the values come from **Settings → Secrets and variables → Actions**:
`NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_ORG` and `SENTRY_PROJECT` as *variables*
(they are not secrets and are baked in at build time), `SENTRY_AUTH_TOKEN` as a
*secret* — the Dockerfile mounts it with BuildKit so it never lands in an image
layer. Set none of them and the image builds without Sentry.

## Layout

```
app/
  src/app/            routes: / , /[slug] , not-found, sitemap, robots,
                      api/submit-form, api/test-mail, api/health,
                      globals.css (the theme)
  src/components/
    blocks/           one component per page-builder block
    layout/           header, footer
    ui/               small shared primitives
    form/             the form renderer and its field components
    TrackingScripts   GTM + Meta pixel, both opt-in
    JsonLd            renders one structured-data graph
  src/hooks/          scroll, sticky header, mobile nav
  src/lib/            site defaults, demo copy, link resolution, env,
                      json-ld (schema.org), form-fields + form-mail
  src/sanity/         client, queries, image helpers, metadata mapping,
                      site-information fetch, redirects, generated types
  scripts/seed/       one file per seeded page, plus the singletons and forms
  scripts/check-jsonld.ts   assertions over the structured data
  scripts/check-form.ts     assertions over the form layout + allow-list
studio/
  schemaTypes/
    blocks/           one file per block
    objects/          shared field groups (seo, link, cta)
  tools/              custom studio panels (the media library)
  structure.ts        studio menu and singletons
                      (site information, navigation, footer)
```

## Deploying the studio

`.github/workflows/deploy-sanity-studio.yml` builds and deploys the studio on
every push to `main` that touches `studio/`, and can be run by hand from the
Actions tab. One deploy at a time — a new push cancels a run in progress.

Configure it once, under **Settings → Secrets and variables → Actions**:

| Where          | Name                       | Needed?  | What it is                                                        |
| -------------- | -------------------------- | -------- | ----------------------------------------------------------------- |
| Secrets        | `SANITY_AUTH_TOKEN`        | yes      | Deploy token — sanity.io/manage → API → Tokens, or `npx sanity login` and copy from `~/.config/sanity` |
| Variables      | `SANITY_STUDIO_PROJECT_ID` | yes      | Same project id as `studio/.env`                                   |
| Variables      | `SANITY_STUDIO_DATASET`    | optional | Defaults to `production`                                           |
| Variables      | `SANITY_STUDIO_TITLE`      | optional | Defaults to `Studio`                                               |
| Variables      | `SANITY_STUDIO_SITE_URL`   | optional | Public site address, for "Send test mail" in Form settings          |
| Variables      | `SANITY_STUDIO_HOSTNAME`   | optional | Which `*.sanity.studio` to deploy to; unset reuses the existing one |

None of the `SANITY_STUDIO_*` values is a secret — they ship inside the studio
bundle, which is why they are *variables* and why they are set at job level:
Vite bakes them in at build time, so setting them only on the deploy step would
be too late.

The workflow fails early with a pointer to this table when the project id is
missing, rather than part way through a build.

**The app is not deployed here.** Host it wherever you like — the workflow
deliberately only covers the studio.

For Netlify, `app/netlify.toml` has the build settings: set the site's base
directory to `app` so Netlify picks it up. It publishes `.next` (the UI default
deploys raw source, so every route 404s) and tells the secrets scanner to skip
the public `NEXT_PUBLIC_*` and Sentry org/project values. `SENTRY_AUTH_TOKEN`
is a real secret and stays scanned.

## Commands

```bash
# app/
npm run dev          npm run build        npm run start
npm run lint         npm run typecheck    npm run typegen
npm run check:jsonld npm run check:form
npm run seed         npm run seed:site    npm run seed:forms
npm run seed:home    npm run seed:about   npm run seed:contact
npm run seed:nav

# studio/
npm run dev          npm run build        npm run deploy
npm run typegen      npm run schema:extract
```

## Notes

- `npm run build` needs a reachable Sanity project, since pages are prerendered
  from CMS content. The header and footer degrade gracefully if the CMS is
  unreachable; page content does not, on purpose — an outage should surface as
  an error, not as a silently empty page.
- Placeholder images live in `app/public/images/`. Replace them with real photos
  and update the paths in `demo-content.ts`.
- Sanity reads are cached under one tag (`sanity`, see `src/sanity/fetch.ts`) and refresh at most once a day on their own. To make a publish go live within seconds, per project:
  1. Set `SANITY_REVALIDATE_SECRET` on the host to a long random string.
  2. In sanity.io/manage -> API -> Webhooks, add one: URL `<site>/api/revalidate`, dataset `production`, trigger on create/update/delete, projection `{_type}`, method POST, and the same secret.

  Without the webhook the site still works; edits just take up to a day to appear. **Refresh website** in the studio expires the cache by hand (it needs `SANITY_STUDIO_SITE_URL` in `studio/.env`, and the editor pastes `SANITY_REVALIDATE_SECRET` once).
