# Restaurant Management SaaS Platform — Online Ordering System

[![CI Pipeline](https://github.com/devvarshney45/Online-Ordering-system/actions/workflows/ci.yml/badge.svg)](https://github.com/devvarshney45/Online-Ordering-system/actions)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Node Version](https://img.shields.io/badge/node-%3E%3D20.0.0-blue.svg)
![TypeScript](https://img.shields.io/badge/typescript-strict-blue.svg)

Production-oriented GitHub-ready monorepo for an enterprise **Restaurant Management SaaS Platform & Online Ordering System**. Engineered with a **Modular Monolith** architecture following **Clean Architecture** and **Domain-Driven Design (DDD)** principles, offering a clear migration path to microservices.

---

## 🏗️ Architecture Overview

```
                          +-----------------------------------+
                          |    Next.js Web App (apps/web)     |
                          | React 18, Tailwind, Query, Zustand|
                          +-----------------+-----------------+
                                            |
                                            v (HTTP / WS)
                          +-----------------+-----------------+
                          |    Nginx Reverse Proxy (80)       |
                          +-----------------+-----------------+
                                            |
                                            v
                          +-----------------+-----------------+
                          |   NestJS API (apps/api:3001)      |
                          |  Swagger / BullMQ / Socket.IO     |
                          +-----------------+-----------------+
                                            |
        +-----------------------------------+-----------------------------------+
        |                                   |                                   |
        v                                   v                                   v
+---------------+                   +---------------+                   +---------------+
| PostgreSQL 15 |                   |    Redis 7    |                   | Prometheus /  |
|  Prisma ORM   |                   | Cache & Queues|                   |    Grafana    |
+---------------+                   +---------------+                   +---------------+
```

The system is structured as a **Modular Monolith** with 15 isolated domain boundaries inside `apps/api/src/modules/`. Internal events are decoupled via an Event-Driven Architecture (EDA) layer.

---

## 🛠️ Mandatory Technologies

### Frontend (`apps/web`)

- **Next.js 14+** (App Router)
- **React 18**
- **TypeScript** (Strict Mode)
- **Tailwind CSS**
- **shadcn/ui** design system components
- **TanStack React Query** (Server state management & caching)
- **Zustand** (Client state management)
- **React Hook Form** + **Zod** (Type-safe form validation)

### Backend (`apps/api`)

- **NestJS**
- **TypeScript** (Strict Mode)
- **Prisma ORM**
- **PostgreSQL 15**
- **Redis 7** & **BullMQ**
- **Socket.IO** (Real-time Kitchen Display System)
- **Swagger / OpenAPI** specs at `/api/docs`

### Infrastructure & Ops (`infrastructure/`)

- **Docker** & **Docker Compose**
- **Nginx** Reverse Proxy
- **Kubernetes** manifests (`Deployments`, `Services`, `Ingress`, `ConfigMap`)
- **Terraform** Infrastructure-as-Code (AWS VPC provisioning)
- **GitHub Actions** CI/CD Pipeline
- **Prometheus** & **Grafana** monitoring
- **ELK Stack** (Logstash configuration)

---

## 📁 Repository Structure

```
/
├── apps/
│   ├── api/                   # NestJS Modular Monolith API
│   │   ├── prisma/            # Prisma Schema & Migrations
│   │   └── src/modules/       # 15 DDD Domain Modules
│   └── web/                   # Next.js 14 App Router Frontend
├── packages/
│   ├── shared/                # Shared DTOs, Zod Schemas, Domain Events, Enums
│   ├── tsconfig/              # Shared strict TSConfig presets
│   └── eslint-config/         # Shared ESLint rules
├── infrastructure/
│   ├── docker/                # Production Dockerfiles (API, Web, Nginx)
│   ├── nginx/                 # Nginx reverse proxy configuration
│   ├── kubernetes/            # K8s manifests
│   ├── terraform/             # IaC scripts
│   └── monitoring/            # Prometheus, Grafana, and Logstash configs
├── docs/                      # Architectural docs & module catalogs
├── .github/workflows/         # CI/CD Pipeline
├── docker-compose.yml         # Local stack deployment
├── PLAN.md                    # Project implementation roadmap
├── ASSUMPTIONS.md             # Technical and domain assumptions
├── REQUIREMENTS_TRACEABILITY.md # Requirement-to-file mapping
├── KNOWN_ISSUES.md            # Unresolved items and backlog
├── package.json               # Monorepo root package.json
└── README.md                  # Project documentation
```

---

## 📦 Required Domain Modules (15/15 Implemented Structure)

1. **Authentication** (`auth`) — JWT & multi-tenant RBAC
2. **Customers** (`customers`) — Customer profiles & order history
3. **Tenants/Restaurants** (`tenants`) — Multi-tenant restaurant management
4. **Branches** (`branches`) — Multi-location management & hours
5. **Menu** (`menu`) — Categories, menu items & modifiers
6. **Cart** (`cart`) — Active cart state calculation
7. **Checkout** (`checkout`) — Checkout flow processing
8. **Orders** (`orders`) — State machine & lifecycle management
9. **Payments** (`payments`) — Stripe & Cash-on-Delivery charge handling
10. **Kitchen** (`kitchen`) — Socket.IO Kitchen Display System (KDS)
11. **Delivery** (`delivery`) — Driver dispatching & tracking
12. **Notifications** (`notifications`) — Event-driven customer notifications
13. **Loyalty** (`loyalty`) — Reward points & member tiers
14. **Reporting** (`reporting`) — Revenue & performance analytics
15. **Admin Configuration** (`admin-config`) — SaaS platform settings

---

## ⚡ Quick Start & Local Setup

### Prerequisites

- Node.js >= 20.x
- npm >= 9.x
- Docker & Docker Compose (Optional for containerized run)

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/devvarshney45/Online-Ordering-system.git
cd Online-Ordering-system
npm install
```

### 2. Environment Variables Setup

Copy the `.env.example` file to `.env`:

```bash
cp .env.example .env
```

### 3. Run Development Servers

To start all workspaces (`web` on `:3000`, `api` on `:3001`) simultaneously:

```bash
npm run dev
```

- **Frontend (Web App)**: `http://localhost:3000`
- **Backend API**: `http://localhost:3001/api/v1`
- **Swagger Documentation**: `http://localhost:3001/api/docs`

---

## 🐳 Docker Local Stack Startup

To start the full stack including PostgreSQL, Redis, API, Web, Nginx proxy, Prometheus, and Grafana:

```bash
# Build and start all services in background
npm run docker:up

# Tear down all container services
npm run docker:down
```

- **Nginx Proxy**: `http://localhost:80`
- **Grafana Dashboard**: `http://localhost:3002`
- **Prometheus Metrics**: `http://localhost:9090`

---

## 🧪 Validation & Testing Commands

```bash
# Run ESLint across all workspaces
npm run lint

# Run Prettier code style check
npm run format:check

# Run TypeScript strict type checks across all workspaces
npm run type-check

# Run all Jest tests (API + Web)
npm run test

# Build shared packages and apps
npm run build

# Generate Prisma Client
npm run prisma:generate --workspace=@restaurant-saas/api

# Run database migrations (requires PostgreSQL)
npm run prisma:migrate --workspace=@restaurant-saas/api

# Seed database (requires PostgreSQL)
npm run prisma:seed --workspace=@restaurant-saas/api
```

---

## 🔑 Database Setup & Demo Credentials

### Database Setup Commands

```bash
# 1. Start PostgreSQL (via Docker or local service)
docker-compose up -d postgres

# 2. Synchronize schema & apply initial migration
npx prisma db push --schema=apps/api/prisma/schema.prisma

# 3. Seed database with demo tenant, branch, users, and menu
npm run prisma:seed --workspace=@restaurant-saas/api

# 4. Check migration status
npx prisma migrate status --schema=apps/api/prisma/schema.prisma
```

### Seeded Demo Accounts (Password: `Password123!`)

| Role                | Email                      | Access Scope                           |
| ------------------- | -------------------------- | -------------------------------------- |
| **Tenant Admin**    | `admin@demogourmet.com`    | Full tenant admin & portal management  |
| **Branch Manager**  | `manager@demogourmet.com`  | Branch operations & menu management    |
| **Kitchen Staff**   | `kitchen@demogourmet.com`  | Real-time Kitchen Display System (KDS) |
| **Delivery Driver** | `driver@demogourmet.com`   | Driver dispatch & OTP verification     |
| **Customer**        | `customer@demogourmet.com` | Storefront ordering & loyalty          |

---

## 🌿 Repository Workflow

This monorepo follows standard Git flow conventions:

- `main` — Production-ready code releases.
- `develop` — Integration branch for features.
- `feature/*` — Feature branches (e.g. `feature/project-foundation`).

---

## 📊 Implementation Status

| Feature / Area        | Status      | Notes                                                                               |
| --------------------- | ----------- | ----------------------------------------------------------------------------------- |
| Monorepo Setup        | ✅ Complete | npm workspaces configured                                                           |
| Shared Core Package   | ✅ Complete | Enums, Interfaces, DTOs & Events created                                            |
| NestJS API Foundation | ✅ Complete | 15 DDD modules + Swagger setup                                                      |
| Next.js Frontend      | ✅ Complete | Tailwind, shadcn/ui, Query, Zustand & Zod                                           |
| Infrastructure & Ops  | ✅ Complete | Docker, K8s, Terraform, Monitoring & CI/CD                                          |
| Prisma Schema         | ✅ Complete | Multi-tenant schema defined                                                         |
| Authentication        | ✅ Complete | JWT, RBAC, refresh tokens, unit tests                                               |
| Menu & Categories     | ✅ Complete | CRUD, reorder, option groups, pagination, filtering, search, soft delete, seed data |
| Cart & Orders         | ✅ Complete | State calculations, status machine, Redis                                           |
| Payments              | ✅ Complete | Stripe mock, webhooks, unit tests                                                   |
| Kitchen & Delivery    | ✅ Complete | Socket.IO KDS, driver OTP, BullMQ jobs                                              |
| Notifications         | ✅ Complete | BullMQ worker, 7 event handlers                                                     |
| Customer Storefront   | ✅ Complete | Menu browsing, cart, checkout, order tracking, customer auth                        |
| Merchant Admin Portal | ✅ Complete | Dashboard analytics, order management, menu/category CRUD, branches, settings       |

## ✅ Validation Status

| Check              | Result     | Notes                                 |
| ------------------ | ---------- | ------------------------------------- |
| TypeScript         | ✅ Pass    | Strict mode across all workspaces     |
| ESLint             | ✅ Pass    | No warnings or errors                 |
| Prettier           | ✅ Pass    | Formatted and checked                 |
| Build              | ✅ Pass    | API, Web, and Shared packages built   |
| Prisma Generate    | ✅ Pass    | Client generated successfully         |
| API Tests          | ✅ Pass    | 75 tests passing                      |
| Web Tests          | ✅ Pass    | 15 tests passing                      |
| Prisma Format      | ⚠️ Skipped | No DATABASE_URL in local environment  |
| Prisma Validate    | ⚠️ Skipped | No DATABASE_URL in local environment  |
| Database Migration | ⚠️ Skipped | Docker/PostgreSQL unavailable locally |
| Database Seed      | ⚠️ Skipped | Docker/PostgreSQL unavailable locally |
