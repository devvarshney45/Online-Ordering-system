# System Architecture & Design Specification

## Overview

The **Restaurant Management SaaS Platform** is engineered using a **Modular Monolith** pattern designed for high maintainability, strict domain boundaries, and an eventual seamless migration path to microservices.

```
                  +-----------------------------------+
                  |   Next.js Frontend (apps/web)     |
                  | React 18, Tailwind, Query, Zustand|
                  +-----------------+-----------------+
                                    |
                                    v (HTTP / WebSockets)
                  +-----------------+-----------------+
                  |   Nginx Reverse Proxy (80)        |
                  +-----------------+-----------------+
                                    |
                                    v
                  +-----------------+-----------------+
                  |   NestJS API (apps/api:3001)      |
                  |  Swagger / BullMQ / Socket.IO     |
                  +-----------------+-----------------+
                                    |
        +---------------------------+---------------------------+
        |                           |                           |
        v                           v                           v
+---------------+           +---------------+           +---------------+
| PostgreSQL 15 |           |    Redis 7    |           | Prometheus /  |
|  Prisma ORM   |           | Queues & Cache|           |    Grafana    |
+---------------+           +---------------+           +---------------+
```

## Modular Monolith & DDD Strategy

1. **Domain-Driven Design (DDD)**: Each module (e.g. `orders`, `payments`, `kitchen`, `delivery`) encapsulates its own controllers, services, repositories, and domain events.
2. **Clean Architecture Layering**:
   - **Domain Layer**: Core entity models & business invariants in `@restaurant-saas/shared`.
   - **Application Layer**: NestJS Services handling use-cases and event orchestration.
   - **Infrastructure Layer**: Prisma ORM repositories, Redis queue handlers, and Socket.IO gateways.
   - **Interface / API Layer**: REST endpoints documented via OpenAPI / Swagger.

## Microservices Migration Blueprint

When traffic demands independent scaling (e.g. scaling `kitchen` or `delivery` during rush hours), each NestJS module in `apps/api/src/modules/` can be decoupled into a standalone microservice by:

1. Extracting the NestJS module into a dedicated service directory in `apps/`.
2. Replacing local `@OnEvent()` event-emitter handlers with Redis Pub/Sub, NATS, or RabbitMQ message brokers.
3. Decoupling the database tables into standalone PostgreSQL microservice databases.
