# Known Issues & Backlog

## Foundation Phase Notes

- [x] **Prisma Client Generation**: Deferred live PostgreSQL connection during initial type check / build step (`npx prisma generate` needs to be run after installing `node_modules`).
- [x] **Mock Interfaces**: Modular Monolith controllers contain clearly marked stub data for MVP validation prior to DB seeding.

## Backlog / Planned Technical Debt Items

1. **Live Stripe Integration**: Stripe SDK mock endpoints require real `STRIPE_SECRET_KEY` credentials in production.
2. **Kubernetes Ingress SSL**: Production K8s ingress requires `cert-manager` for automated Let's Encrypt TLS termination.
