import { UserRole, OrderStatus, PaymentStatus, DeliveryStatus, TenantStatus } from '../enums';

export interface IUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  tenantId?: string;
  branchId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ITenant {
  id: string;
  name: string;
  slug: string;
  status: TenantStatus;
  createdAt: string;
  updatedAt: string;
}

export interface IBranch {
  id: string;
  tenantId: string;
  name: string;
  address: string;
  phone: string;
  isOpen: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface IMenuItem {
  id: string;
  tenantId: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  imageUrl?: string;
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface IOrderItem {
  id: string;
  menuItemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  specialInstructions?: string;
}

export interface IOrder {
  id: string;
  orderNumber: string;
  tenantId: string;
  branchId: string;
  customerId: string;
  status: OrderStatus;
  subtotal: number;
  tax: number;
  deliveryFee: number;
  totalAmount: number;
  items: IOrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface IPayment {
  id: string;
  orderId: string;
  tenantId: string;
  amount: number;
  status: PaymentStatus;
  transactionId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface IDelivery {
  id: string;
  orderId: string;
  driverId?: string;
  status: DeliveryStatus;
  address: string;
  estimatedTimeMinutes?: number;
  createdAt: string;
  updatedAt: string;
}
