# Internal Domain Events Catalog

The platform utilizes internal event-driven communication (via NestJS `EventEmitterModule` in MVP phase, ready for NATS/RabbitMQ in microservices phase).

| Event Name             | Producer Module       | Consumer Modules                        | Description                                         |
| ---------------------- | --------------------- | --------------------------------------- | --------------------------------------------------- |
| `order.created`        | `checkout` / `orders` | `kitchen`, `notifications`, `reporting` | Emitted when a new order is placed and validated.   |
| `order.status_updated` | `orders` / `kitchen`  | `notifications`, `delivery`             | Emitted when an order transitions between statuses. |
| `payment.processed`    | `payments`            | `orders`, `loyalty`, `notifications`    | Emitted on successful credit card / wallet charge.  |
| `payment.failed`       | `payments`            | `orders`, `notifications`               | Emitted when a payment transaction is rejected.     |
| `kitchen.order_queued` | `orders`              | `kitchen`                               | Emitted to push ticket onto Kitchen Display System. |
| `delivery.assigned`    | `delivery`            | `notifications`                         | Emitted when a driver accepts a delivery order.     |
