import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

@Injectable()
export class NotificationsService {
  @OnEvent('order.created')
  handleOrderCreated(payload: { orderId: string; customerId: string }) {
    console.info(
      `Notification sent for order ${payload.orderId} to customer ${payload.customerId}`,
    );
  }
}
