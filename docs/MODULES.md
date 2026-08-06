# Domain Modules Catalog (15 Required Modules)

1. **Authentication (`auth`)**: JWT/Refresh Token auth, multi-tenant RBAC (SuperAdmin, TenantAdmin, Manager, KitchenStaff, Driver, Customer).
2. **Customers (`customers`)**: Customer profile management, saved addresses, favorite items.
3. **Tenants/Restaurants (`tenants`)**: Multi-tenant onboarding, tenant branding, custom domain routing, subscription status.
4. **Branches (`branches`)**: Multi-branch location management, operating hours, geolocation geofencing.
5. **Menu (`menu`)**: Category hierarchy, menu items, modifier groups (toppings, sizes), availability toggles.
6. **Cart (`cart`)**: Real-time session cart calculations, tax estimation, coupon validation.
7. **Checkout (`checkout`)**: Multi-step checkout pipeline converting session carts into confirmed domain orders.
8. **Orders (`orders`)**: Order lifecycle state machine (`PENDING` -> `CONFIRMED` -> `IN_PREPARATION` -> `READY` -> `DELIVERED`).
9. **Payments (`payments`)**: Payment gateway integration (Stripe, Cash on Delivery, Wallet), transaction auditing.
10. **Kitchen (`kitchen`)**: Real-time Kitchen Display System (KDS) powered by Socket.IO WebSocket streams.
11. **Delivery (`delivery`)**: Driver assignment, delivery dispatching, transit tracking, ETA estimation.
12. **Notifications (`notifications`)**: Internal event-driven SMS, Email, and Push notification triggers.
13. **Loyalty (`loyalty`)**: Reward points accumulation, tier levels (Silver, Gold, Platinum), discount redemptions.
14. **Reporting (`reporting`)**: Merchant revenue analytics, peak hour heatmaps, menu item popularity metrics.
15. **Admin Configuration (`admin-config`)**: SaaS global platform settings, currency defaults, maintenance modes.
