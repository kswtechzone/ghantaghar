# Hourlyplace — Documentation

A full-stack hotel booking platform for **short-term (hourly) and long-term room stays**, featuring vendor management, admin controls, PWA support, and push notifications.

---

## Table of Contents

1. [Functionality](#functionality)
2. [Architecture](#architecture)
3. [Deployment Steps](#deployment-steps)

---

## Functionality

### User Features

| Feature | Description |
|---|---|
| **Browse Hotels** | Search hotels by location, date, duration, purpose, price, rating, and amenities. Results grouped by city on homepage with ISR. |
| **Hotel Detail** | View hotel info, room types, dynamic pricing, amenities, reviews, Google Maps embed, and image gallery. |
| **Room Booking** | Select duration (3h/6h/12h/24h), see dynamic pricing, check real-time availability with conflict detection. |
| **User Registration** | Register as USER or VENDOR. A 6-digit verification code is sent via email. Account is locked until verified. |
| **Login / Logout** | Rate-limited login (5 attempts per 15 min per email). JWT stored in httpOnly cookie. |
| **Dashboard** | Manage bookings (cancel/pay), saved hotels, profile info, and upload verification documents (ID, passport, etc.). |
| **Password Change** | Two methods: (1) authenticated change requiring current password, (2) email-verified change via 6-digit code. |
| **Forgot Password** | Request a temporary password sent to email. |
| **Favorites** | Save hotels to wishlist for quick access. |
| **Reviews** | Rate and review hotels/rooms after stay. |
| **Push Notifications** | Subscribe to browser push notifications. Real-time in-app notification bell (polls every 3s). |

### Vendor Features

| Feature | Description |
|---|---|
| **Vendor Registration** | Register as a vendor — creates a pending business profile requiring admin approval. |
| **Hotel Management** | CRUD hotels: name, location, description, images, cover photo, registration doc, Google Maps link. |
| **Room Management** | CRUD rooms with category, description, pricing (3h/6h/12h/24h), quantity, dynamic pricing rules (date-specific and day-of-week). |
| **Gallery Management** | Upload/delete hotel images. |
| **Booking Management** | View incoming bookings, accept or reject with reason. |
| **Analytics** | Dashboard with booking stats, revenue, and occupancy metrics. |
| **Blog Management** | Create and manage blog posts (up to 5 images per post). |
| **Profile** | Update business profile info. |

### Admin Features

| Feature | Description |
|---|---|
| **Platform Overview** | Aggregated analytics: total users, vendors, hotels, bookings, revenue. |
| **Vendor Management** | Approve or reject vendor applications, handle deletion requests. |
| **User Management** | View all users, manage roles. |
| **Verification Management** | Review and approve/reject user identity documents. |
| **Hotel Oversight** | Suspend, archive, or delete hotel listings. |
| **Review Moderation** | Moderate user reviews. |
| **Reference Data** | CRUD for countries, districts, cities, amenities, and stay purposes. |
| **Archived Hotels** | View soft-deleted hotel listings. |

### API Endpoints

All API routes are under `/api/`.

#### Auth (`/api/auth/`)
| Method | Path | Description |
|---|---|---|
| POST | `/register` | Register user (sends verification code via email) |
| POST | `/verify-email` | Verify email with 6-digit code |
| POST | `/login` | Login (rate-limited, verified email required) |
| POST | `/logout` | Clear auth cookie |
| POST | `/forgot-password` | Send temporary password to email |
| POST | `/request-password-change` | Send 6-digit code for password change |
| POST | `/confirm-password-change` | Verify code and set new password |
| POST | `/change-password` | Authenticated: verify old password, set new |

#### Hotels (`/api/hotels`)
| Method | Path | Description |
|---|---|---|
| GET | `/` | Search hotels with filters (location, country, district, duration, purpose, rating, amenities, sort, pagination) |

#### Bookings (`/api/bookings`)
| Method | Path | Description |
|---|---|---|
| GET | `/` | List user's bookings with conflict suggestions |
| PATCH | `/[id]` | Cancel a booking |
| POST | `/[id]/pay` | Simulated payment (stub) |

#### User (`/api/user/`)
| Method | Path | Description |
|---|---|---|
| GET/PUT | `/profile` | Get/update profile (multipart) |
| GET | `/bookings` | User's booking history |
| GET/POST/DELETE | `/favorites` | Manage saved hotels |
| POST | `/reviews` | Create a review |
| GET/POST | `/verification` | Upload identity documents |

#### Vendor (`/api/vendor/`)
| Method | Path | Description |
|---|---|---|
| GET/DELETE | `/profile` | Get/delete vendor profile |
| GET/POST | `/hotels` | List/create hotels |
| DELETE/PATCH | `/hotels/[id]` | Update/delete hotel |
| POST/DELETE | `/hotels/[id]/gallery` | Manage hotel images |
| POST | `/rooms` | Create room |
| DELETE/PATCH | `/rooms/[id]` | Update/delete room |
| POST | `/rooms/images` | Upload room images |
| GET | `/bookings` | List bookings for vendor's hotels |
| PATCH | `/bookings/[id]` | Accept/reject booking |
| GET | `/analytics` | Vendor analytics dashboard data |

#### Admin (`/api/admin/`)
| Method | Path | Description |
|---|---|---|
| GET/PATCH | `/vendors` | List/approve vendor applications |
| GET | `/users` | List all users |
| GET | `/analytics` | Platform analytics |
| GET/PATCH | `/verifications` | Review user documents |
| GET/PATCH/DELETE | `/reviews` | Moderate reviews |
| GET/PATCH/DELETE | `/hotels/[id]` | Oversight on hotels |
| POST/DELETE | `/amenities` | Manage amenities |
| POST/DELETE | `/stay-purposes` | Manage stay purposes |
| POST/DELETE | `/locations` | Manage location hierarchy |
| GET | `/archived-hotels` | View soft-deleted hotels |

#### Reference (`/api/`)
| Method | Path | Description |
|---|---|---|
| GET | `/countries` | List countries |
| GET | `/districts?country=` | List districts by country |
| GET | `/locations` | Full location hierarchy |
| GET | `/geo` | IP-based country code lookup |
| GET | `/amenities` | List all amenities |
| GET | `/stay-purposes` | List stay purposes |
| GET/POST | `/blogs` | List/create blog posts |
| GET | `/blogs/[id]` | Get blog post |

#### Utility (`/api/`)
| Method | Path | Description |
|---|---|---|
| POST | `/upload` | Upload image to Cloudinary (5MB limit) |
| POST/DELETE | `/push/subscribe` | Manage push subscriptions |
| GET | `/notifications` | List user notifications |

### Frontend Pages

| Route | Type | Description |
|---|---|---|
| `/` | ISR (60s) | Homepage with hero search and hotel grids by city |
| `/login` | Client | Login form with role-based redirect |
| `/register` | Client | Registration with password strength meter, role toggle |
| `/forgot-password` | Client | Request temporary password |
| `/search` | Client | Full hotel search with filters, pagination, mobile sidebar |
| `/hotel/[id]` | SSR | Hotel detail with booking form, reviews, gallery, maps |
| `/blog/[id]` | SSR | Blog post detail |
| `/blogs` | SSR | Blog listing |
| `/contact` | Static | Contact form (UI only) |
| `/dashboard/user` | Client | User dashboard (bookings, favorites, profile, documents) |
| `/dashboard/vendor` | Client | Vendor dashboard (hotels, rooms, bookings, analytics, blogs) |
| `/admin/dashboard` | Client | Admin dashboard (users, vendors, verifications, hotels, reviews) |
| `/profile` | Client | Full profile editor |
| `/error.tsx` | Error boundary | Global error fallback |
| `/loading.tsx` | Loading | Global loading state |
| `/not-found.tsx` | 404 | Custom 404 page |

---

## Architecture

### Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 16.2.2 (App Router) |
| **Language** | TypeScript (strict mode) |
| **UI** | React 19.2.4, CSS variables (no Tailwind) |
| **Database** | PostgreSQL (via Prisma ORM 5.22.0) |
| **Auth** | JWT (`jsonwebtoken`) in httpOnly cookies |
| **Email** | Nodemailer via Gmail SMTP |
| **File Storage** | Cloudinary (image uploads) |
| **Push Notifications** | Web Push API + VAPID keys |
| **Logging** | Pino + pino-pretty (development) |
| **Password Hashing** | bcrypt |

### Project Structure

```
hourlyplace/
├── .env                      # Environment variables
├── next.config.ts            # Next.js configuration
├── tsconfig.json             # TypeScript configuration
├── package.json              # Dependencies and scripts
├── pnpm-lock.yaml            # pnpm lockfile
├── pnpm-workspace.yaml       # pnpm workspace config
├── server.ts                 # Production standalone entry
├── instrumentation.ts        # Server startup logging
├── prisma/
│   └── schema.prisma         # Database schema (all models)
├── public/
│   ├── sw.js                 # Service Worker (push notifications)
│   └── manifest.json         # PWA manifest
├── scripts/
│   └── check-setup.js        # Post-install diagnostics
├── src/
│   ├── app/                  # Next.js App Router
│   │   ├── layout.tsx        # Root layout (header, footer, theme)
│   │   ├── page.tsx          # Homepage
│   │   ├── error.tsx         # Error boundary
│   │   ├── loading.tsx       # Loading state
│   │   ├── not-found.tsx     # 404 page
│   │   ├── globals.css       # Global CSS variables
│   │   ├── api/              # API route handlers
│   │   │   ├── auth/         # Auth routes (8 endpoints)
│   │   │   ├── admin/        # Admin routes (10 endpoints)
│   │   │   ├── vendor/       # Vendor routes (9 endpoints)
│   │   │   ├── user/         # User routes (4 endpoints)
│   │   │   ├── bookings/     # Booking routes (3 endpoints)
│   │   │   ├── hotels/       # Hotel search (1 endpoint)
│   │   │   ├── blogs/        # Blog routes (2 endpoints)
│   │   │   ├── countries/    # Reference data
│   │   │   ├── districts/
│   │   │   ├── locations/
│   │   │   ├── geo/
│   │   │   ├── amenities/
│   │   │   ├── stay-purposes/
│   │   │   ├── notifications/
│   │   │   ├── upload/
│   │   │   └── push/
│   │   └── [...pages]        # Frontend pages (13 routes)
│   ├── components/           # Shared React components (18)
│   │   ├── BookingConflictModal.tsx
│   │   ├── ConfirmationModal.tsx
│   │   ├── CountryFlag.tsx
│   │   ├── DashboardMobileSelector.tsx
│   │   ├── FavoriteButton.tsx
│   │   ├── Footer.tsx
│   │   ├── GalleryGrid.tsx
│   │   ├── HeroSearch.tsx
│   │   ├── HotelGridSection.tsx
│   │   ├── LocationRibbon.tsx
│   │   ├── LoginPromptModal.tsx
│   │   ├── ManageBlogsTab.tsx
│   │   ├── NavigationProgressBar.tsx
│   │   ├── NotificationBell.tsx
│   │   ├── PushNotificationToggle.tsx
│   │   ├── PwaRegistry.tsx
│   │   ├── ThemeToggle.tsx
│   │   └── UserMenu.tsx
│   ├── lib/                  # Core libraries
│   │   ├── prisma.ts         # Prisma client singleton
│   │   ├── auth.ts           # Session helpers
│   │   ├── jwt.ts            # JWT sign/verify
│   │   ├── api-utils.ts      # Error handler wrapper
│   │   ├── logger.ts         # Pino logger
│   │   ├── mail.ts           # Nodemailer transporter
│   │   ├── validation.ts     # Password/email validation
│   │   ├── cloudinary.ts     # Cloudinary upload
│   │   └── webpush.ts        # Web Push config
│   ├── proxy.ts              # Middleware (auth guard)
│   ├── instrumentation.ts    # Server startup hook
│   └── types/                # TypeScript type declarations
│       └── process.d.ts      # Process type augmentation
└── backend/                  # Separate NestJS backend (unused)
```

### Data Flow

```
Browser ──HTTP──> Next.js Edge (Proxy)
                       │
                       ▼
              Next.js Server
         ┌───────────────┴──────────────┐
         ▼                               ▼
   Server Components              API Route Handlers
   (Pages)                        (/api/*)
         │                               │
         ▼                               ▼
    Prisma ORM ────SQL────> PostgreSQL Database
         │
         ▼
    External Services:
    • Cloudinary (image uploads)
    • SMTP (email: verification codes, password resets)
    • Web Push (browser notifications)
    • ipwho.is (IP geolocation)
```

### Authentication Flow

1. **Registration**: User submits form → server creates unverified user → generates 6-digit code → stores in `EmailVerification` table (15 min expiry) → sends code via email → user enters code → `/api/auth/verify-email` marks user as verified.
2. **Login**: User submits credentials → server checks rate limit (5 attempts/15 min per email) → validates password → checks `isVerified` → issues JWT (1-day expiry) → sets `auth_token` httpOnly cookie.
3. **Session**: Every request reads `auth_token` cookie → verifies JWT → extracts `userId` + `role` → proxy middleware protects `/dashboard/*` and `/admin/*` routes.
4. **Role Hierarchy**: `SUPER_ADMIN` automatically passes all `ADMIN` role checks.

### Database Schema

**Core Models**: `User`, `Vendor`, `Hotel`, `Room`, `RoomPricing`, `DynamicPricing`, `Booking`, `Review`, `Favorite`

**Reference Models**: `LocationCountry`, `LocationDistrict`, `LocationCity`, `StayPurpose`, `HotelAmenity`, `RoomAmenity`

**Mapping Models**: `HotelAmenityMapping`, `RoomAmenityMapping`, `HotelPurposeMapping`

**Content Models**: `Blog`, `BlogImage`, `RoomImage`, `HotelImage`

**Notification Models**: `Notification`, `PushSubscription`, `UserDocument`

**Verification Model**: `EmailVerification` — stores 6-digit codes for registration and password changes (15 min expiry, single-use).

### Key Design Decisions

- **JWT in httpOnly cookie**: Prevents XSS token theft (vs. localStorage).
- **Prisma Singleton**: Single PrismaClient instance cached globally in non-production (hot-reload safe).
- **Rate Limiting**: In-memory Map for login attempts (lost on restart; acceptable for MVP).
- **Vendor Deletion**: Soft delete (`isArchived=true`) + role downgrade to USER after admin approval.
- **Hotel Deletion**: Soft via status `SUSPENDED` for approved hotels.
- **Dynamic Pricing**: Date-specific and day-of-week overrides fall back to base `RoomPricing`.
- **Booking Conflicts**: Suggests 3 alternative time slots within 48h at 15-min intervals.
- **Notifications**: Polling every 3 seconds; native desktop notifications via Service Worker.
- **Error Handling**: `withErrorHandler()` wrapper standardizes API error logging with Pino.
- **Standalone Output**: Next.js `output: 'standalone'` for self-contained deployment.

---

## Deployment Steps

### Prerequisites

- **Node.js** >= 18
- **pnpm** >= 11
- **PostgreSQL** 14+ database (cloud or self-hosted)
- **SMTP credentials** for email (Gmail App Password or any SMTP provider)
- **Cloudinary account** for image uploads
- **VAPID keys** for push notifications (optional)

### 1. Clone & Install

**Requirements**: Node.js >= 18, pnpm >= 11

```bash
git clone <repository-url> hourlyplace
cd hourlyplace
pnpm install
```

### 2. Configure Environment

Edit `.env` with your production values:

```env
# Database
DATABASE_URL="postgresql://user:password@host:5432/hourlyplace"

# Server Port
PORT=3000

# Mail
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
SMTP_FROM="Hourlyplace <noreply@hourlyplace.com>"

# JWT
JWT_SECRET="your-secure-random-secret-here"

# Cloudinary
CLOUDINARY_CLOUD_NAME="your-cloud"
CLOUDINARY_API_KEY="your-key"
CLOUDINARY_API_SECRET="your-secret"

# Web Push (generate with: pnpm web-push generate-vapid-keys)
NEXT_PUBLIC_VAPID_PUBLIC_KEY="your-public-key"
VAPID_PRIVATE_KEY="your-private-key"
VAPID_SUBJECT="mailto:support@hourlyplace.com"
```

### 3. Database Setup

```bash
# Push schema to database
npx prisma db push

# Or generate migration (recommended for production)
npx prisma migrate dev --name init

# Seed admin account
npx tsx seedAdmin.ts
```

### 4. Build

```bash
pnpm build
```

This runs `prisma generate && next build`.

### 5. Deploy Options

#### Option A: Standalone Node.js Server (recommended)

Run the built standalone server:

```bash
node server.ts
```

The app serves on the port specified by the `PORT` env var (default 3000).

#### Option B: Docker

Create a `Dockerfile`:

```dockerfile
FROM node:20-alpine AS base
RUN corepack enable && corepack prepare pnpm@latest --activate

FROM base AS builder
WORKDIR /app
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
RUN pnpm fetch
COPY . .
RUN pnpm build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
EXPOSE 3000
ENV PORT=3000
CMD ["node", "server.ts"]
```

Build and run:

```bash
docker build -t hourlyplace .
docker run -p 3000:3000 --env-file .env hourlyplace
```

#### Option C: Vercel

```bash
pnpm add -g vercel
vercel
```

Note: When deploying to Vercel, set `output: 'standalone'` is not needed (Vercel handles this). Consider removing it from `next.config.ts` for Vercel deployment.

### 6. Post-Deployment Checklist

- [ ] Database connection verified (logs `Database connected via Prisma` on startup)
- [ ] SMTP email sending working (test registration flow)
- [ ] JWT secret changed from default
- [ ] Cloudinary uploads working
- [ ] Admin account created and accessible at `/login`
- [ ] Static pages rendering (homepage, search, hotel detail)
- [ ] Push notifications working (HTTPS required for Service Worker)
- [ ] PWA manifest and service worker registered

### 7. Environment-Specific Notes

- **HTTPS Required**: Service Workers and Push Notifications require HTTPS. Use a reverse proxy (Nginx, Caddy) or deploy behind a TLS-terminating load balancer.
- **Database Migrations**: Use `prisma migrate deploy` in production, not `prisma db push`.
- **Logging**: In production, Pino outputs JSON logs by default (no pretty-print). Use a log aggregator (Datadog, Papertrail) to collect them.
- **Rate Limiting**: The in-memory rate limiter resets on server restart. For multi-instance deployments, replace with Redis-based rate limiting.

### Scripts Reference

```bash
pnpm dev             # Start development server (hot reload)
pnpm build           # Generate Prisma client + build Next.js
pnpm start           # Start production server
pnpm lint            # Run ESLint
pnpm export          # Static export
```
