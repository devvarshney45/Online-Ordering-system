import { z } from 'zod';
import { OrderStatus, PaymentMethod } from '../enums';

export const LoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export type LoginDto = z.infer<typeof LoginSchema>;

export const CreateOrderSchema = z.object({
  tenantId: z.string().uuid(),
  branchId: z.string().uuid(),
  items: z
    .array(
      z.object({
        menuItemId: z.string().uuid(),
        quantity: z.number().int().positive(),
        specialInstructions: z.string().optional(),
      }),
    )
    .min(1, 'Order must contain at least one item'),
  deliveryAddress: z.string().min(5, 'Delivery address is required'),
  paymentMethod: z.nativeEnum(PaymentMethod),
});

export type CreateOrderDto = z.infer<typeof CreateOrderSchema>;

export const UpdateOrderStatusSchema = z.object({
  orderId: z.string().uuid(),
  status: z.nativeEnum(OrderStatus),
});

export type UpdateOrderStatusDto = z.infer<typeof UpdateOrderStatusSchema>;
