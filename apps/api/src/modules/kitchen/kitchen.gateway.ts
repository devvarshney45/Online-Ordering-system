import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
} from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({ cors: { origin: '*' } })
export class KitchenGateway {
  @WebSocketServer()
  server!: Server;

  @SubscribeMessage('kitchen.status_update')
  handleStatusUpdate(@MessageBody() data: { orderId: string; status: string }) {
    this.server.emit('order_updated', data);
    return { event: 'kitchen.status_update', data };
  }
}
