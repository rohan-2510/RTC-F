# RTC Taekwondo Academy

Official website for **Raibag Taekwondo Center (RTC)** — a martial arts academy in Raibag, Karnataka. The site presents the academy’s programs, coach, gallery, and contact details so visitors can learn about training and get in touch.

[![React](https://img.shields.io/badge/React-19-20232A?style=flat&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=flat&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-38B2AC?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![React Router](https://img.shields.io/badge/React_Router-7-CA4245?style=flat&logo=react-router&logoColor=white)](https://reactrouter.com/)

## Overview

RTC Taekwondo Academy is a responsive marketing site built with React and Vite. All content is static and lives in the frontend. There is no server, database, or authentication.

Visitors can:

- Browse a home page with a photo slideshow, academy highlights, and program previews
- Read about head coach **Master Jaidipp Desae** (3rd Dan Black Belt)
- Open the photo gallery in a lightbox
- Find the academy on the map and reach the team by phone, email, or WhatsApp

## Features

- **Four public pages** — Home, Coach, Gallery, and Contact, with client-side routing
- **Responsive layout** — shared navigation and footer that work on mobile and desktop
- **Hero slideshow** — rotating academy photos with slide controls
- **Automatic gallery** — every image in `frontend/src/gallery` is included without editing the gallery component
- **Direct contact** — click-to-call, email, WhatsApp, and an embedded Google Map
- **Ready to deploy** — Vite production build with a Vercel config included

## Pages

| Route | Page | Contents |
| --- | --- | --- |
| `/` | Home | Hero, stats, why train at RTC, programs, student stories |
| `/coach` | Coach | Profile, biography, and credentials |
| `/gallery` | Gallery | Photo grid and fullscreen lightbox |
| `/contact` | Contact | Address, phone, email, WhatsApp, and map |

## Tech stack

| Layer | Choice |
| --- | --- |
| UI | React 19 |
| Build tool | Vite 7 |
| Routing | React Router 7 |
| Styling | Tailwind CSS 3 |
| Icons | React Icons |
| Hosting | Static hosting (Vercel config included) |

Brand colors and fonts are set in `frontend/tailwind.config.js`: primary red `#DC2626`, near-black text, Inter for body copy, and Outfit for headings.

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or later
- npm (included with Node.js)

### Install and run

```bash
cd frontend
npm install
npm run dev
```

Open the URL Vite prints in the terminal. The default is [http://localhost:5173](http://localhost:5173).

### Scripts

Run these from the `frontend` directory.

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server with hot reload |
| `npm run build` | Create a production build in `frontend/dist` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Lint the project with ESLint |



## Editing the site

**Text.** Page copy is in the React components:

| What to change | File |
| --- | --- |
| Home content, stats, programs, testimonials | `frontend/src/pages/Home.jsx` |
| Coach biography and credentials | `frontend/src/pages/Coach.jsx` |
| Address, phone, email, WhatsApp, map | `frontend/src/pages/Contact.jsx` |
| Footer links and contact block | `frontend/src/components/Footer.jsx` |
| Navigation links | `frontend/src/components/Navbar.jsx` |

**Fixed images** live in `frontend/public`:

| Asset | File |
| --- | --- |
| Logo and favicon | `logo1.png` |
| Home slideshow | `slide1.jpeg` … `slide4.jpeg` |
| Program cards | `Children.jpeg`, `Teens.jpeg`, `Camp.jpeg` |
| Coach portraits | `Coach.jpeg`, `coach2.jpeg`, `coach3.jpeg` |

**Gallery.** Add `.jpeg`, `.jpg`, `.png`, `.gif`, `.webp`, or `.svg` files to `frontend/src/gallery`. The gallery page imports them automatically. An empty folder shows a “Photos coming soon” message.

## Deployment

The frontend is a static site. `frontend/vercel.json` already sets the Vite build:

- Install command: `npm install`
- Build command: `npm run build`
- Output directory: `dist`

On Vercel, set the project root to `frontend`. No environment variables are required. The same `dist` folder can be uploaded to any static host.

## Contact

**Raibag Taekwondo Center**  
Mahadev Mangal Karyalay, Siddheshwar Galli, Raibag 591317

- Phone: [+91 9945634099](tel:+919945634099)
- Email: [prartanajd1703@gmail.com](mailto:prartanajd1703@gmail.com)
- WhatsApp: [wa.me/919945634099](https://wa.me/919945634099)
- Instagram: [@raibag_taekwondo_center](https://www.instagram.com/raibag_taekwondo_center)
- YouTube: [@raibagtaekwondocentre](https://youtube.com/@raibagtaekwondocentre)
- Facebook: [Raibag Taekwondo Center](https://www.facebook.com/share/17sTqNP3id/)
