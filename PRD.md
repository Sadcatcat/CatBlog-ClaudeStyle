# Warm Ink Blog — Product Requirements Document

**Version:** 1.0.0
**Status:** Ready for Development
**Date:** 2026-05-12

---

## Executive Summary

Warm Ink is a self-hosted personal blog CMS designed around Anthropic's Claude.com editorial design language. It combines a warm-cream-canvas public-facing blog with a full-featured admin dashboard. The system is packaged as a single Docker container with SQLite local storage — deployable to any VPS with a single `docker compose up -d` command.

### Core Value Proposition

- **Design-first blogging.** Every surface follows Claude's warm-editorial aesthetic: cream canvas, coral accents, Copernicus serif headlines, dark navy product surfaces.
- **Zero-dependency deployment.** SQLite file storage, no external database, one Docker command to production.
- **Full CMS capabilities.** Markdown editor, draft/publish workflow, category/tag taxonomy, SEO fields, comment moderation, analytics dashboard.
- **Reader analytics.** Track page views, scroll depth, read completion, referrer sources — all stored locally, no third-party trackers.

---

## User Stories

### Public Reader

| ID | Story | Priority |
|---|---|---|
| R1 | As a reader, I can browse a grid of published posts with category and tag filters | P0 |
| R2 | As a reader, I can search posts by keyword | P1 |
| R3 | As a reader, I can read a full article with warm editorial typography | P0 |
| R4 | As a reader, I can see related posts at the bottom of an article | P2 |
| R5 | As a reader, I can navigate between previous/next posts | P2 |
| R6 | As a reader, I can leave a comment on a post | P1 |
| R7 | As a reader, I can view the about page to learn about the author | P2 |

### Blog Author / Admin

| ID | Story | Priority |
|---|---|---|
| A1 | As an admin, I can log in to a secure dashboard | P0 |
| A2 | As an admin, I can create, edit, and delete posts with a Markdown editor | P0 |
| A3 | As an admin, I can save posts as drafts and publish them later | P0 |
| A4 | As an admin, I can assign categories and tags to posts | P0 |
| A5 | As an admin, I can set SEO title and description for each post | P1 |
| A6 | As an admin, I can mark posts as featured for homepage prominence | P2 |
| A7 | As an admin, I can manage categories (create, delete) | P1 |
| A8 | As an admin, I can manage tags (create) | P2 |
| A9 | As an admin, I can moderate comments (approve, mark as spam, delete) | P1 |
| A10 | As an admin, I can view site-wide analytics (views, visitors, read completions) | P1 |
| A11 | As an admin, I can view per-post analytics with daily breakdowns | P2 |
| A12 | As an admin, I can configure blog settings (title, description, social links, etc.) | P1 |

### DevOps / Deployer

| ID | Story | Priority |
|---|---|---|
| D1 | As a deployer, I can start the blog with `docker compose up -d` | P0 |
| D2 | As a deployer, I can configure the blog via environment variables | P0 |
| D3 | As a deployer, I can persist all data via Docker volumes | P0 |
| D4 | As a deployer, I can run database migrations automatically on startup | P0 |

---

## Functional Specifications

### 1. Public Blog Frontend

#### 1.1 Homepage
- **Hero band:** Cream canvas with serif display headline, editorial sub-headline, primary CTA (coral button) linking to blog.
- **Stats bar:** Post count, category count, year display in canvas-soft band.
- **Featured posts:** Up to 3 featured posts in a 3-column card grid (canvas-card surface). Each card shows category badge, title, excerpt, date, tags.
- **Recent posts:** 6 most recent posts in 3-column grid on canvas-soft background.
- **Category browse:** Dark navy surface band with category tiles showing name + post count.
- **CTA band:** Coral full-bleed callout card inviting readers to browse all posts.

#### 1.2 Blog Listing (`/blog`)
- **Category tabs:** Horizontal pill-style filter tabs; active tab uses canvas-card background.
- **Search bar:** Text input + search button; clear button appears when search is active.
- **Tag cloud:** Clickable tag pills; active tag highlighted in coral.
- **Post grid:** 3-column responsive grid. Each card shows cover image placeholder, category badge, title (serif), excerpt, date, tags.
- **Pagination:** Previous/Next buttons with page counter, server-side paginated (12 per page).
- **Empty state:** Friendly message when no posts match filters.

#### 1.3 Post Detail (`/blog/[slug]`)
- **Reading experience:** 3-column-width max container (max-w-3xl), serif title, editorial breadcrumb trail.
- **Markdown rendering:** Headers, bold, italic, links, images, code blocks (dark surface), blockquotes (coral left border).
- **Post navigation:** Previous/Next post links at bottom with divider.
- **Related posts:** 3 related posts (same category) in card grid.
- **Comments section:** Client-rendered comment form (name, email, content) + existing comments list.
- **Analytics tracking:** Invisible client component recording page view, scroll depth (25/50/75/100%), read completion (90%+ scroll).

#### 1.4 About Page (`/about`)
- Content from settings (`about_content` key).
- Stats display (post count, year started).
- Coral CTA card for contact/engagement.

### 2. Admin Dashboard

#### 2.1 Authentication
- **Login page:** Dark surface, spike-mark logo, username/password form.
- **Session:** JWT token stored in httpOnly cookie, 7-day expiry.
- **Protection:** All `/admin/*` routes redirect to login if unauthenticated.

#### 2.2 Dashboard Overview (`/admin`)
- Stats cards: Total Views, Unique Visitors, Published Posts, Drafts.
- Quick action tiles: New Post (coral), Manage Posts, Comments, Settings.
- Top 5 posts by views (30 days).

#### 2.3 Post Management (`/admin/posts`)
- Filter tabs: All / Published / Draft / Archived.
- Post list: Title, status badge, category, date, View/Edit/Delete actions.
- Empty state with "Create your first post" CTA.
- Delete with confirmation dialog.

#### 2.4 Post Editor (`/admin/editor`)
- **Create mode:** Empty editor with all fields.
- **Edit mode:** Loads existing post via `?slug=` query parameter.
- **Title input:** Full-width, display-sm font, no border — editorial feel.
- **Category selector:** Dropdown from existing categories.
- **Status buttons:** Save Draft / Publish buttons.
- **Feature toggle:** Star button toggling is_featured.
- **Tag selector:** Toggle pills for all existing tags.
- **Markdown editor:** `@uiw/react-md-editor` with live preview, 500px height.
- **Excerpt field:** Textarea with character counter (max 500).
- **SEO settings:** Collapsible section with SEO title (max 70) and description (max 160), each with character counter.

#### 2.5 Categories (`/admin/categories`)
- Create form: name + description inputs.
- Category list: name, slug, post count, delete button.

#### 2.6 Tags (`/admin/tags`)
- Create form: name input.
- Tag cloud: pill-style display with post count.

#### 2.7 Comments (`/admin/comments`)
- Filter tabs: Pending / Approved / Spam.
- Comment cards: author info, linked post, content, moderation actions.
- Actions: Approve, Mark as Spam, Delete.

#### 2.8 Analytics (`/admin/analytics`)
- Time range selector: 7 / 30 / 90 days.
- Summary cards: Total Views, Unique Visitors, Reads Complete, Active Posts.
- Daily views bar chart (CSS-only, no library dependency).
- Top 10 posts table.

#### 2.9 Settings (`/admin/settings`)
- **General:** Blog title, description, URL, posts per page.
- **Comments:** Enable/disable toggle, moderation toggle.
- **Analytics:** Enable/disable toggle.
- **Content:** About page content (textarea), footer text.
- **Social:** GitHub URL, Twitter URL.
- Save button with success feedback.

### 3. Analytics System

#### 3.1 Event Tracking
- **Client-side:** `AnalyticsTracker` component on post pages.
- **Session ID:** Generated once per browser session (sessionStorage).
- **Events tracked:**
  - `view` — on page load
  - `scroll_25` — 25% scroll depth
  - `scroll_50` — 50% scroll depth
  - `scroll_75` — 75% scroll depth
  - `scroll_100` — 100% scroll depth
  - `read_complete` — scrolled past 90%
- **Data recorded:** post_id, event_type, session_id, referrer, user_agent, timestamp.
- **Daily rollup:** Aggregate table updated on each view for fast dashboard queries.

#### 3.2 Analytics API
- `POST /api/analytics` — Public endpoint for event tracking.
- `GET /api/analytics` — Admin endpoint for aggregated data.
- Query params: `post_slug` (per-post), `days` (time range).

---

## Technical Architecture

### Technology Stack

| Layer | Technology | Rationale |
|---|---|---|
| Framework | Next.js 14 (App Router) | React SSR/SSG, API routes, Docker-friendly standalone output |
| Language | TypeScript | Type safety across the full stack |
| Database | SQLite via better-sqlite3 | Zero-config, single-file, synchronous API, WAL mode |
| Auth | JWT (jose) + bcrypt | Stateless, httpOnly cookies, no external auth service |
| Styling | Tailwind CSS 3 | Design token alignment with DESIGN.md, zero-runtime |
| Markdown | @uiw/react-md-editor | WYSIWYG + preview, GFM support |
| Container | Docker multi-stage | ~150MB final image, Alpine-based |
| Testing | Vitest + Testing Library | Fast, Vite-native, React component testing |

### Data Model

```
users
├── id (INTEGER PK)
├── username (TEXT UNIQUE)
├── password_hash (TEXT)
├── display_name (TEXT)
├── role (TEXT: 'admin')
└── timestamps

categories
├── id (INTEGER PK)
├── name (TEXT)
├── slug (TEXT UNIQUE)
├── description (TEXT)
└── created_at

tags
├── id (INTEGER PK)
├── name (TEXT)
├── slug (TEXT UNIQUE)
└── created_at

posts
├── id (INTEGER PK)
├── title (TEXT)
├── slug (TEXT UNIQUE)
├── content (TEXT — Markdown)
├── excerpt (TEXT)
├── cover_image (TEXT)
├── category_id (FK → categories)
├── status (TEXT: 'draft'|'published'|'archived')
├── is_featured (INTEGER: 0|1)
├── seo_title (TEXT)
├── seo_description (TEXT)
├── og_image (TEXT)
├── published_at (TEXT)
└── timestamps

post_tags (junction)
├── post_id (FK → posts)
└── tag_id (FK → tags)

comments
├── id (INTEGER PK)
├── post_id (FK → posts)
├── parent_id (FK → comments, self-referential)
├── author_name (TEXT)
├── author_email (TEXT)
├── content (TEXT)
├── status (TEXT: 'pending'|'approved'|'spam')
└── created_at

analytics_events
├── id (INTEGER PK)
├── post_id (FK → posts)
├── event_type (TEXT)
├── session_id (TEXT)
├── referrer (TEXT)
├── user_agent (TEXT)
└── created_at

analytics_daily (rollup)
├── id (INTEGER PK)
├── post_id (FK → posts)
├── date (TEXT)
├── views (INTEGER)
├── unique_visitors (INTEGER)
├── reads_complete (INTEGER)
├── avg_scroll_depth (REAL)
└── UNIQUE(post_id, date)

settings
├── key (TEXT PK)
├── value (TEXT)
└── updated_at

media
├── id (INTEGER PK)
├── filename (TEXT)
├── original_name (TEXT)
├── mime_type (TEXT)
├── size_bytes (INTEGER)
├── url (TEXT)
├── alt_text (TEXT)
└── created_at
```

### API Routes

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/login` | No | Authenticate, return JWT |
| GET | `/api/auth/check` | No | Verify current session |
| GET | `/api/posts` | No | List posts (filtered) |
| POST | `/api/posts` | Yes | Create post |
| GET | `/api/posts/[slug]` | No | Get single post |
| PUT | `/api/posts/[slug]` | Yes | Update post |
| DELETE | `/api/posts/[slug]` | Yes | Delete post |
| GET | `/api/categories` | No | List categories |
| POST | `/api/categories` | Yes | Create category |
| PUT | `/api/categories/[slug]` | Yes | Update category |
| DELETE | `/api/categories/[slug]` | Yes | Delete category |
| GET | `/api/tags` | No | List tags |
| POST | `/api/tags` | Yes | Create tag |
| POST | `/api/comments` | No | Submit comment |
| GET | `/api/comments` | No | List comments (admin: all) |
| PATCH | `/api/comments/[id]` | Yes | Moderate comment |
| DELETE | `/api/comments/[id]` | Yes | Delete comment |
| POST | `/api/analytics` | No | Track event |
| GET | `/api/analytics` | Yes | Get analytics data |
| GET | `/api/settings` | No | Get public settings |
| PUT | `/api/settings` | Yes | Update settings |

### Project Structure

```
warm-ink-blog/
├── Dockerfile
├── docker-compose.yml
├── package.json
├── tsconfig.json
├── next.config.js
├── tailwind.config.js
├── postcss.config.js
├── .env.example
├── .dockerignore
├── .gitignore
├── PRD.md                     ← This document
├── src/
│   ├── app/
│   │   ├── layout.tsx         ← Root layout (Nav + Footer)
│   │   ├── page.tsx           ← Homepage
│   │   ├── globals.css        ← DESIGN.md tokens as Tailwind
│   │   ├── not-found.tsx      ← 404 page
│   │   ├── blog/
│   │   │   ├── page.tsx       ← Blog listing
│   │   │   └── [slug]/
│   │   │       └── page.tsx   ← Post detail
│   │   ├── about/
│   │   │   └── page.tsx       ← About page
│   │   ├── admin/
│   │   │   ├── layout.tsx     ← Admin shell (sidebar)
│   │   │   ├── page.tsx       ← Dashboard
│   │   │   ├── login/page.tsx ← Admin login
│   │   │   ├── posts/page.tsx ← Post management
│   │   │   ├── editor/page.tsx← Post editor
│   │   │   ├── categories/    ← Category management
│   │   │   ├── tags/          ← Tag management
│   │   │   ├── comments/      ← Comment moderation
│   │   │   ├── analytics/     ← Analytics dashboard
│   │   │   └── settings/      ← Blog settings
│   │   └── api/               ← API route handlers
│   ├── components/
│   │   ├── Nav.tsx
│   │   ├── Footer.tsx
│   │   ├── AnalyticsTracker.tsx
│   │   └── CommentSection.tsx
│   └── lib/
│       ├── db.ts              ← Database connection
│       ├── auth.ts            ← JWT auth utilities
│       ├── analytics.ts       ← Analytics tracking
│       ├── api-utils.ts       ← API helpers
│       ├── migrate.ts         ← Schema migration
│       └── seed.ts            ← Sample data
└── tests/                     ← Test files
```

---

## Design System Compliance

This product strictly follows the DESIGN.md specification:

### Color Map

| DESIGN Token | Tailwind Class | Usage |
|---|---|---|
| `{colors.canvas}` #faf9f5 | `bg-canvas` | Page background, hero bands |
| `{colors.primary}` #cc785c | `bg-primary`, `text-primary` | CTAs, links, coral callout cards |
| `{colors.surface-card}` #efe9de | `bg-canvas-card` | Feature cards, content cards |
| `{colors.surface-dark}` #181715 | `bg-surface-dark` | Code blocks, admin sidebar, footer |
| `{colors.ink}` #141413 | `text-ink` | All headlines |
| `{colors.body}` #3d3d3a | `text-ink-body` | Running text |
| `{colors.hairline}` #e6dfd8 | `border-hairline` | Card borders, inputs |

### Typography Map

| DESIGN Token | Tailwind Class | Font Stack |
|---|---|---|
| `display-xl` (64px) | `text-display-xl` | Cormorant Garamond, 400, -1.5px |
| `display-lg` (48px) | `text-display-lg` | Cormorant Garamond, 400, -1px |
| `display-md` (36px) | `text-display-md` | Cormorant Garamond, 400, -0.5px |
| `display-sm` (28px) | `text-display-sm` | Cormorant Garamond, 400, -0.3px |
| `body-md` (16px) | `text-body-md` | Inter, 400, 1.55 |
| `body-sm` (14px) | `text-body-sm` | Inter, 400, 1.55 |
| `code` (14px) | `font-mono` | JetBrains Mono |

### Surface Rhythm

| Band | Background | Component |
|---|---|---|
| 1. Hero | `canvas` | Serif headline + editorial body |
| 2. Stats | `canvas-soft` | Stat numbers in display-md |
| 3. Featured | `canvas` | Card-feature grid (3-up) |
| 4. Recent | `canvas-soft` | Bordered cards (3-up) |
| 5. Categories | `surface-dark` | Dark elevated tiles |
| 6. CTA | `primary` (coral) | Full-bleed coral callout |
| 7. Footer | `surface-dark` | 4-column dark footer |

---

## Deployment Guide

### Prerequisites
- Docker and Docker Compose installed on target VPS
- Port 3000 available (configurable)

### Quick Start (3 steps)

```bash
# 1. Clone or upload the project to your VPS
scp -r ./warm-ink-blog user@vps:/home/user/

# 2. Configure environment
cd /home/user/warm-ink-blog
cp .env.example .env
# Edit .env — change JWT_SECRET and admin credentials!

# 3. Start
docker compose up -d
```

The blog is now running at `http://your-vps-ip:3000`.

### Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `JWT_SECRET` | Yes | — | Long random string for session signing |
| `BLOG_TITLE` | No | Warm Ink | Blog title shown in header |
| `BLOG_DESCRIPTION` | No | — | Meta description |
| `BLOG_URL` | No | http://localhost:3000 | Canonical URL |
| `ADMIN_USERNAME` | No | admin | Initial admin username |
| `ADMIN_PASSWORD` | No | admin123 (change!) | Initial admin password |
| `DATABASE_PATH` | No | /app/data/blog.db | SQLite file location |
| `PORT` | No | 3000 | Host port mapping |

### First Login
1. Navigate to `http://your-ip:3000/admin`
2. Log in with credentials from `.env`
3. Change password immediately after first login (via admin settings)
4. Configure blog settings in `/admin/settings`

### Persistence
- Database: `/app/data/blog.db` — volume mounted to `blog_data`
- Uploads: `/app/public/uploads` — bind mounted to `./public/uploads`

### Reverse Proxy (Nginx example)

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## Testing Strategy

### Unit Tests
- Database query functions (CRUD operations)
- Authentication (token creation, verification, password hashing)
- Analytics event tracking logic
- Input validation (Zod schemas)
- API route handlers

### Integration Tests
- Full post lifecycle: create → read → update → delete
- Comment submission and moderation flow
- Analytics event recording and aggregation
- Settings read/write cycle
- Auth flow: login → session check → protected routes

### Smoke Tests
- Homepage renders with seeded data
- Blog listing renders with filters
- Post detail renders markdown content
- Admin login works
- Admin dashboard loads analytics

### Test Commands
```bash
npm test              # Run all tests
npm run test:watch    # Watch mode
```

---

## Known Limitations & Future Work

### v1.0 Limitations
- No image upload (media table exists but upload endpoint not implemented — use external image URLs)
- No RSS/Atom feed generation
- No email notifications for comments
- No multi-user support (single admin user)
- No post scheduling (publish-at functionality)
- Cover images use placeholder colored divs (upload not wired)
- No sitemap.xml generation
- No syntax highlighting in code blocks (plain monospace rendering)

### Planned for v1.1
- Image upload with local storage
- RSS feed generation
- Post scheduling (publish at specific date/time)
- Sitemap auto-generation
- Syntax highlighting via rehype-highlight
- Reading time estimation
- Dark mode toggle for readers

---

## Appendix: DESIGN.md Reference

The full design system specification is in `DESIGN.md` at the project root. Key principles:

> **Cream is the brand.** Pure white reads as "any other AI tool"; the warm tint (#faf9f5) is the differentiator.
> **Coral is the voltage.** Used scarcely on individual elements, generously on full-bleed callout cards.
> **Serif display is the voice.** Copernicus at weight 400 with negative tracking — literary, not bombastic.
> **Dark navy shows the product.** Code blocks, analytics, admin sidebar all live on dark surfaces.
> **Color-block elevation over shadows.** Depth comes from surface contrast, not drop shadows.

---

*This PRD was generated as part of the Warm Ink Blog project. For questions, refer to the source code and inline documentation.*
