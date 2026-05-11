# Warm Ink — Personal Blog CMS

A self-hosted personal blog CMS with warm editorial design, following the Anthropic Claude.com design language. Cream canvas, coral accents, Copernicus serif display — a distinctly humanist alternative to cold blue-gray blog templates.

## Quick Start (VPS Deployment)

```bash
# 1. Upload to your server
scp -r ./warm-ink-blog user@your-server:/home/user/

# 2. Configure environment
cd /home/user/warm-ink-blog
cp .env.example .env
# Edit .env — CHANGE JWT_SECRET and ADMIN_PASSWORD!

# 3. Start
docker compose up -d
```

Blog at `http://your-server-ip:3000` · Admin at `/admin`

## Local Development

```bash
npm install
npm run db:migrate    # Set up database and default admin user
npm run db:seed       # (Optional) Populate with sample content
npm run dev           # http://localhost:3000
npm test              # Run test suite
```

## Features

**Public Blog**
- Homepage with featured posts, recent posts, category browsing
- Blog listing with category/tag filters and keyword search
- Post detail with warm editorial typography and Markdown rendering
- Comment system with moderation queue
- Reading analytics (views, scroll depth, read completion)
- About page
- Previous/next post navigation and related posts

**Admin Dashboard (CMS)**
- Markdown editor with live preview (`@uiw/react-md-editor`)
- Draft/publish workflow with post status management
- Category and tag taxonomy management
- Comment moderation (approve/spam/delete)
- Analytics dashboard with daily views bar chart and top posts
- Blog settings panel (title, description, social links, feature toggles)
- SEO fields (title, description) with character counters
- Featured post flagging

**Architecture**
- Next.js 14 App Router with TypeScript
- SQLite via better-sqlite3 — zero external dependencies
- JWT auth with bcrypt password hashing
- Docker multi-stage build (~150MB final image)
- DESIGN.md token system mapped to Tailwind CSS

## Project Structure

```
src/
├── app/                  # Next.js App Router pages & API routes
│   ├── page.tsx          # Homepage
│   ├── blog/             # Blog listing + post detail
│   ├── about/            # About page
│   ├── admin/            # Protected CMS dashboard
│   └── api/              # REST API endpoints
├── components/           # Shared React components
│   ├── Nav.tsx           # Top navigation (DESIGN.md top-nav)
│   ├── Footer.tsx        # Dark navy footer
│   ├── AnalyticsTracker  # Scroll depth + view tracking
│   └── CommentSection    # Comment form + list
└── lib/                  # Core utilities
    ├── db.ts             # SQLite connection
    ├── auth.ts           # JWT + bcrypt auth
    ├── analytics.ts      # Event tracking + aggregation
    ├── migrate.ts        # Schema migration
    └── seed.ts           # Sample data
```

## API Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/auth/login` | No | Login, returns JWT |
| GET | `/api/auth/check` | No | Verify session |
| GET/POST | `/api/posts` | GET:No POST:Yes | List/Create posts |
| GET/PUT/DELETE | `/api/posts/[slug]` | GET:No Others:Yes | Read/Update/Delete post |
| GET/POST | `/api/categories` | GET:No POST:Yes | List/Create categories |
| GET/POST | `/api/tags` | GET:No POST:Yes | List/Create tags |
| POST/GET | `/api/comments` | No | Submit/List comments |
| PATCH/DELETE | `/api/comments/[id]` | Yes | Moderate/Delete comment |
| POST/GET | `/api/analytics` | POST:No GET:Yes | Track/Query analytics |
| GET/PUT | `/api/settings` | GET:No PUT:Yes | Read/Update settings |

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `JWT_SECRET` | — | **Required** — long random string |
| `BLOG_TITLE` | Warm Ink | Site title |
| `BLOG_DESCRIPTION` | — | Meta description |
| `ADMIN_USERNAME` | admin | Initial admin user |
| `ADMIN_PASSWORD` | admin123 | Initial admin password (change!) |
| `DATABASE_PATH` | /app/data/blog.db | SQLite file location |

## Nginx Reverse Proxy

```nginx
server {
    listen 80;
    server_name your-domain.com;
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## Design System

This project strictly follows the [DESIGN.md](./DESIGN.md) specification:

- **Canvas:** #faf9f5 (warm cream, never pure white)
- **Primary:** #cc785c (coral — warm, humanist)
- **Dark surface:** #181715 (navy — for code, admin, footer)
- **Display:** Cormorant Garamond serif at weight 400 with negative tracking
- **Body:** Inter humanist sans at weight 400
- **Code:** JetBrains Mono
- **Rhythm:** Alternating cream → card → dark → coral bands at 96px sections

## License

Personal use. Built with care.
