# RTC Taekwondo Academy

Official website and Content Management System (CMS) for **Raibag Taekwondo Center (RTC)** — a martial arts academy in Raibag, Karnataka. Built with React, Vite, pure modular CSS, and Supabase.

[![React](https://img.shields.io/badge/React-19-20232A?style=flat&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=flat&logo=vite&logoColor=white)](https://vite.dev/)
[![React Router](https://img.shields.io/badge/React_Router-7-CA4245?style=flat&logo=react-router&logoColor=white)](https://reactrouter.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Backend-3ECF8E?style=flat&logo=supabase&logoColor=white)](https://supabase.com/)
[![CSS3](https://img.shields.io/badge/CSS-Modular_BEM-1572B6?style=flat&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)

## Overview

RTC Taekwondo Academy is a full-stack, database-driven martial arts academy website with a protected Admin Dashboard. Public visitors can explore training programs, read about head coach **Master Jaidipp Desae** (3rd Dan Black Belt), browse the photo gallery, and contact the academy directly. Authorized administrators can manage nearly all site content without touching code.

When Supabase environment variables are not configured, the public site gracefully falls back to the bundled academy assets and content.

## Features

- **Public Website** — Responsive Home, Coach, Gallery, and Contact pages with a black, white, and RTC red athletic aesthetic
- **Pure CSS Design System** — Modular BEM stylesheets powered by CSS custom properties (`Outfit` headings, `Inter` body) with `prefers-reduced-motion` support
- **Protected Admin Dashboard** — Secured with Supabase Auth, server-side `admin_profiles` verification, and PostgreSQL Row Level Security (RLS)
- **Full Content Management** — Manage gallery photos, student stories, achievements, training programs, coach profile, hero slideshow, homepage highlights, and contact/social settings
- **Supabase Media Storage** — Client-side file validation, image optimization, and storage in the `rtc-media` bucket
- **Interactive Gallery Lightbox** — Masonry grid with fullscreen lightbox, keyboard navigation, and mobile touch swipe support
- **Direct Contact** — Click-to-call, email, WhatsApp CTA, social links, and embedded Google Map

## Routes

### Public Pages

| Route | Page | Contents |
| --- | --- | --- |
| `/` | Home | Hero slideshow, academy highlights, why choose RTC, programs, achievements, student stories, CTA |
| `/coach` | Coach | Split-screen portrait, biography, credentials, training philosophy |
| `/gallery` | Gallery | Responsive masonry photo grid and fullscreen lightbox |
| `/contact` | Contact | WhatsApp & phone CTAs, address, email, social links, Google Map |

### Admin CMS Routes

| Route | Section | Purpose |
| --- | --- | --- |
| `/admin/login` | Admin Login | Email/password sign-in and password reset (no public registration) |
| `/admin` | Overview | Content statistics and quick actions |
| `/admin/gallery` | Gallery | Multi-photo upload, captions, featured/publish toggles, reorder, delete |
| `/admin/stories` | Student Stories | Add, edit, publish, and reorder student testimonials |
| `/admin/achievements` | Achievements | Manage competitions, medals, certificates, and event photos |
| `/admin/programs` | Programs | Manage training programs, age groups, and descriptions |
| `/admin/coach` | Coach Profile | Update bio, rank, philosophy quote, portraits, and credentials |
| `/admin/homepage` | Homepage Content | Manage hero slides, academy highlights, and feature cards |
| `/admin/settings` | Contact & Settings | Update academy address, phone, WhatsApp, email, map, and socials |

## Tech Stack

| Layer | Choice |
| --- | --- |
| UI | React 19 |
| Build tool | Vite 7 |
| Routing | React Router 7 |
| Styling | Standard CSS (CSS Variables + BEM) |
| Icons | React Icons |
| Backend & Auth | Supabase (PostgreSQL, Auth, Storage, RLS) |
| Hosting | Vercel (`vercel.json` included) |

## Project Structure

```text
frontend/
├── public/                 # Static fallback images & logo
├── supabase/
│   └── schema.sql          # PostgreSQL tables, RLS policies, storage bucket & seed data
├── src/
│   ├── admin/              # Admin layout, components, pages & admin.css
│   ├── components/         # Navbar, Footer, Reveal
│   ├── data/               # Fallback static academy data
│   ├── gallery/            # Local fallback gallery images
│   ├── hooks/              # Auth & SiteSettings contexts
│   ├── pages/              # Public pages (Home, Coach, Gallery, Contact)
│   ├── services/           # Supabase client, storage & CRUD services
│   ├── styles/             # variables.css, global.css, typography.css, animations.css, responsive.css
│   └── utils/              # Image validation/optimization & icon mapping
├── .env.example            # Environment variable template
├── SUPABASE_SETUP.md       # Step-by-step Supabase & admin provisioning guide
└── package.json
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or later
- npm (included with Node.js)
- A [Supabase](https://supabase.com/) project (optional for static fallback preview; required for Admin CMS)

### Install and Run

```bash
cd frontend
npm install
npm run dev
```

Open the URL Vite prints in the terminal (default: [http://localhost:5173](http://localhost:5173)).

### Configure Supabase

See [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) for complete instructions on:
1. Setting `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local`
2. Running `supabase/schema.sql` in the Supabase SQL Editor
3. Provisioning the first administrator in `admin_profiles`

### Scripts

Run these from the `frontend` directory:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server with hot reload |
| `npm run build` | Create a production build in `frontend/dist` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Lint the project with ESLint |

## Deployment

`frontend/vercel.json` is configured for Vite:

- **Root Directory**: `frontend`
- **Install Command**: `npm install`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`

Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in your Vercel project's **Environment Variables** before deploying.

## Contact

**Raibag Taekwondo Center**  
Mahadev Mangal Karyalay, Siddheshwar Galli, Raibag 591317

- Phone: [+91 9945634099](tel:+919945634099)
- Email: [prartanajd1703@gmail.com](mailto:prartanajd1703@gmail.com)
- WhatsApp: [wa.me/919945634099](https://wa.me/919945634099)
- Instagram: [@raibag_taekwondo_center](https://www.instagram.com/raibag_taekwondo_center)
- YouTube: [@raibagtaekwondocentre](https://youtube.com/@raibagtaekwondocentre)
- Facebook: [Raibag Taekwondo Center](https://www.facebook.com/share/17sTqNP3id/)
