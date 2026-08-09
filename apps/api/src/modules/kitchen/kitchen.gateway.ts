import { Logger } from '@nestjs/common';
import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { OnEvent } from '@nestjs/event-emitter';
import { KitchenService } from './kitchen.service';
import { OrderStatus } from '@prisma/client';

interface JoinBranchPayload {
  branchId: string;
  tenantId: string;
}

interface UpdateStatusPayload {
  tenantId: string;
  orderId: string;
  branchId: string;
  status: OrderStatus;
  note?: string;
}

@WebSocketGateway({
  cors: { origin: '*' },
  namespace: '/kitchen',
})
export class KitchenGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(KitchenGateway.name);

  @WebSocketServer()
  server!: Server;

  constructor(private readonly kitchenService: KitchenService) {}

  handleConnection(client: Socket) {
    this.logger.log(`KDS Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`KDS Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join_branch')
  handleJoinBranch(@ConnectedSocket() client: Socket, @MessageBody() payload: JoinBranchPayload) {
    if (!payload?.branchId) {
      return { status: 'error', message: 'branchId is required' };
    }

    const room = `branch:${payload.branchId}`;
    client.join(room);
    this.logger.log(`Socket ${client.id} joined KDS room: ${room}`);

    return { status: 'ok', room, branchId: payload.branchId };
  }

  @SubscribeMessage('leave_branch')
  handleLeaveBranch(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { branchId: string },
  ) {
    if (payload?.branchId) {
      const room = `branch:${payload.branchId}`;
      client.leave(room);
      this.logger.log(`Socket ${client.id} left KDS room: ${room}`);
    }
    return { status: 'ok' };
  }

  @SubscribeMessage('update_order_status')
  async handleUpdateStatus(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: UpdateStatusPayload,
  ) {
    try {
      const updated = await this.kitchenService.updateTicketStatus(
        payload.tenantId,
        payload.orderId,
        { status: payload.status, note: payload.note },
      );

      // Broadcast update to branch room and to any global branch listeners
      const room = `branch:${payload.branchId}`;
      const eventPayload = {
        orderId: payload.orderId,
        status: payload.status,
        orderNumber: updated.orderNumber,
        timestamp: new Date(),
      };
      this.server.to(room).emit('order_status_changed', eventPayload);
      this.server.to('branch:all').emit('order_status_changed', eventPayload);

      return { status: 'ok', data: updated };
    } catch (err) {
      this.logger.error(`Failed to update status from WebSocket: ${(err as Error).message}`);
      return { status: 'error', message: (err as Error).message };
    }
  }

  /**
   * Listen to domain event 'order.created' and notify branch KDS subscribers in real-time
   */
  @OnEvent('order.created')
  handleOrderCreatedEvent(payload: {
    tenantId: string;
    orderId: string;
    orderNumber: string;
    branchId?: string;
  }) {
    this.logger.log(`Domain Event order.created received for order ${payload.orderNumber}`);
    if (payload.branchId) {
      this.server.to('branch:all').emit('order_created', payload);
      this.server.to(`branch:${payload.branchId}`).emit('order_created', payload);
    } else {
      this.server.emit('order_created', payload);
    }
  }

  /**
   * Listen to domain event 'order.status.changed' and broadcast to KDS
   */
  @OnEvent('order.status.changed')
  handleOrderStatusChangedEvent(payload: {
    tenantId: string;
    orderId: string;
    previousStatus: string;
    newStatus: string;
    branchId?: string;
  }) {
    this.logger.log(
      `Domain Event order.status.changed: ${payload.orderId} (${payload.previousStatus} -> ${payload.newStatus})`,
    );
    if (payload.branchId) {
      this.server.to('branch:all').emit('order_status_changed', payload);
      this.server.to(`branch:${payload.branchId}`).emit('order_status_changed', payload);
    } else {
      this.server.emit('order_status_changed', payload);
    }
  }
}
