# Fairo — Blog CMS + Digital Product Platform

**Fairo** is a personal website and CMS combining **The Journal** (a quiet, typographic blog for reading with margin notes) and **The Shelf** (a tactile catalog of digital products with color-coded product spines, coming-soon tags, and email waitlists).

---

## Key Features

1. **Light-Theme Design System ("Fairo Studio")**:
   * Tokenized color palette (`Daylight #F7F9FC`, `Paper #FFFFFF`, `Ink #14213D`, `Slate #5A6478`, `Lagoon #0F7C8A`, `Marigold #F6B82E`, `Lilac Haze #EEF0FD`, `Mint Haze #E6F4F1`).
   * **Color-Coded Product Spines**: eBook (`#0F7C8A`), Template (`#F6B82E`), Course (`#EE6C57`), Dataset (`#6F63E0`), Software (`#3FA36B`), Prompt pack (`#3B9AE1`), Design asset (`#D94F86`), Other (`#8A93A6`).
2. **The Journal (Blog)**:
   * 680px reading column in Source Serif 4 typography.
   * Sticky Table of Contents on desktop screens (>1200px).
   * **Interactive Margin Notes (Sidenotes)** in Marigold tint box that collapse inline on mobile.
   * Dynamic RSS XML feed (`/feed.xml`) and reading progress bar under header.
3. **The Shelf (Digital Product Catalog)**:
   * Tactile tiles with type spine accent.
   * **Coming Soon Tag** and email **Waitlist Sign-up Form** (with honeypot anti-spam and instant response).
   * Detailed facts (version, file size, format), features checklist, requirements, and changelog tab.
4. **Admin CMS (`/admin`)**:
   * Secure login, JWT authentication in httpOnly cookies, password hashing, failed login lockout protection.
   * **Dashboard**: 4 metric cards (Published, Drafts, Products, 30d Views), Continue writing draft shortcuts with autosave timestamps, and Audit activity feed.
   * **TipTap Rich Text Editor**: Heading H2, bold, italic, quotes, links, images with alt text, Sidenote block builder, and Callout blocks.
   * **Audience Management**: Newsletter subscribers, waitlists, contact messages, and **One-Click CSV Export**.

---

## Getting Started

### Local Setup Instructions

```bash
# 1. Install dependencies
npm install

# 2. Push database schema & generate Prisma Client
npx prisma db push

# 3. Seed database with sample content, products, & admin user
npx ts-node prisma/seed.ts

# 4. Start local development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## CMS Admin Credentials

* **URL**: [http://localhost:3000/admin/login](http://localhost:3000/admin/login)
* **Email**: `admin@fairo.example`
* **Password**: `admin123`
