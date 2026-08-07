-- AlterTable branches
ALTER TABLE "branches" ADD COLUMN IF NOT EXISTS "openingTime" TEXT DEFAULT '08:00';
ALTER TABLE "branches" ADD COLUMN IF NOT EXISTS "closingTime" TEXT DEFAULT '22:00';
ALTER TABLE "branches" ADD COLUMN IF NOT EXISTS "isOrderingPaused" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable users
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "otpCode" TEXT;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "otpExpiresAt" TIMESTAMP(3);
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "oauthProvider" TEXT;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "oauthId" TEXT;

-- AlterTable refresh_tokens
ALTER TABLE "refresh_tokens" ADD COLUMN IF NOT EXISTS "deviceInfo" TEXT;
ALTER TABLE "refresh_tokens" ADD COLUMN IF NOT EXISTS "ipAddress" TEXT;
ALTER TABLE "refresh_tokens" ADD COLUMN IF NOT EXISTS "lastActiveAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateTable tenant_gateway_configs
CREATE TABLE IF NOT EXISTS "tenant_gateway_configs" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "paymentProvider" TEXT NOT NULL DEFAULT 'STRIPE',
    "encryptedPaymentKey" TEXT,
    "notificationProvider" TEXT NOT NULL DEFAULT 'TWILIO',
    "encryptedNotificationKey" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tenant_gateway_configs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "tenant_gateway_configs_tenantId_key" ON "tenant_gateway_configs"("tenantId");

-- AddForeignKey
ALTER TABLE "tenant_gateway_configs" ADD CONSTRAINT "tenant_gateway_configs_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable delivery_otps
CREATE TABLE IF NOT EXISTS "delivery_otps" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "otpCode" TEXT NOT NULL,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "delivery_otps_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "delivery_otps_orderId_key" ON "delivery_otps"("orderId");
