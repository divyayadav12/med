# MedoNext HMS — 3D Website (React + Node/Express + Mongoose)

A full-stack rebuild combining the content of **3d.softy.care** and **advance.softy.care**:
hero with floating 3D dashboard, hospital logo marquee, sideways patient journey,
9 module cards, command-center dashboard, AI features, ABDM/compliance, product family,
gallery, pricing drivers, team, reviews, FAQ and Book-a-Demo — with **3D tilt image cards**
(mouse-follow rotateX/rotateY + glare + layered translateZ), scroll-reveal, animated ECG,
counters, marquee and floating cards.

## Stack
- **Frontend:** React 18 + Vite (`client/`)
- **Backend:** Node.js + Express (`server/`)
- **Database:** MongoDB via **Mongoose** (Admin, Lead, Review, ContentItem models)
- **Admin login:** JWT + bcrypt-hashed password, CMS dashboard at `/#admin`

## Run locally
```bash
# 1) Install everything
npm run install:all

# 2) Configure backend
cp server/.env.example server/.env
#    Edit server/.env -> MONGO_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD

# 3) Seed admin + content into MongoDB
npm run seed

# 4) Terminal 1 — API on http://localhost:5000
npm run dev:server

# 5) Terminal 2 — Website on http://localhost:5173
npm run dev:client
```

> No MongoDB yet? The site still runs in **demo/memory mode**: content, demo form,
> reviews and admin login all work, but data resets when the server restarts.
> Set `MONGO_URI` (local MongoDB or MongoDB Atlas) for permanent storage.

## Admin
- URL: `http://localhost:5173/#admin`
- Admin login is set through ADMIN_EMAIL / ADMIN_PASSWORD environment variables.
- **Change the password in `server/.env` and re-run `npm run seed` before going live.**
- Admin can: view stats, manage demo leads (status/delete), approve/publish reviews,
  and add/delete content cards (modules, products, team, hospitals, gallery).

## API
| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | Server + database status |
| GET | `/api/content?type=module` | Public | CMS cards (module/product/team/hospital/gallery) |
| GET | `/api/reviews` | Public | Approved reviews |
| POST | `/api/leads` | Public | Book-a-demo form → CMS lead list |
| POST | `/api/reviews` | Public | Submit review (draft, needs admin approval) |
| POST | `/api/auth/login` | Public | Admin login → JWT |
| GET | `/api/admin/stats` | Admin | Dashboard counts |
| GET/PATCH/DELETE | `/api/admin/leads/:id` | Admin | Lead management |
| GET/PATCH/DELETE | `/api/admin/reviews/:id` | Admin | Review approval |
| GET/POST/PUT/DELETE | `/api/admin/content/:id` | Admin | Card CMS |

## Production build
```bash
npm run build     # builds client/dist
npm start         # Express serves API + built React app on PORT (default 5000)
```
Set `VITE_API_URL` at build time only if the API runs on a different domain.

## Notes
- Images are loaded from `advance.softy.care/assets/real/…` (the source site).
  Replace URLs in `server/src/data/seedData.js` (or via Admin → Content) with your own CDN copies for production.
- Sample dashboard numbers are labelled "Sample data", matching the source sites.
- Compliance badges use "aligned / ABDM Enabled workflow" wording; verify documents at demo, as on the source site.
