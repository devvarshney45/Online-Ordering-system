# Known Issues & Backlog

## Core Auth & Database Phase Notes

- [x] **Prisma Client Generation & Schema**: Prisma schema formatted, validated, and generated (`@prisma/client` v5.22.0).
- [x] **JWT Authentication**: Full register, login, refresh token rotation, logout, and `@CurrentUser()` / `@Roles()` guards implemented with unit tests.
- [x] **Database Seeding**: Seeding script (`prisma/seed.ts`) created with Demo Tenant (`demo-gourmet`), Branch (`DT-001`), 5 RBAC roles, and Menu hierarchy.

## Backlog / Environment Limitations

1. **Docker Daemon Unavailability**: The host system currently lacks the `docker` CLI daemon executable, so live PostgreSQL container seeding (`npx prisma db seed`) and live database migration (`npx prisma migrate dev`) must be run on a system with PostgreSQL/Docker running.
2. **Live Stripe Integration**: Stripe SDK mock endpoints require real `STRIPE_SECRET_KEY` credentials in production.
3. **Kubernetes Ingress SSL**: Production K8s ingress requires `cert-manager` for automated Let's Encrypt TLS termination.
