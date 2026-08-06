# System Assumptions & Requirements Gaps

## 1. Domain & Multi-Tenancy Strategy

- **Subdomain / Slug Routing**: It is assumed that tenant resolution in production occurs via HTTP host headers (e.g. `tenant-slug.omnirest.com` or `/api/v1/tenants/:slug`).
- **Database Architecture**: Multi-tenancy is implemented via a shared database with a discriminator column (`tenantId`) indexed across all tables for cost efficiency during early MVP phase, with schema-per-tenant readiness for enterprise clients.

## 2. Infrastructure & Operations

- **Node.js Runtime**: Production containers assume Node.js >= 20.x Alpine.
- **Package Manager**: Standard Node.js `npm` workspaces are used as requested.
- **Port Mapping**:
  - `apps/web` running on port `3000`
  - `apps/api` running on port `3001`
  - `Nginx` reverse proxy listening on port `80`
  - `Prometheus` listening on port `9090`
  - `Grafana` listening on port `3002`

## 3. Real-Time Communication

- **Socket.IO Transport**: WebSockets fallback to HTTP long-polling if client firewalls block raw WebSocket frames.
