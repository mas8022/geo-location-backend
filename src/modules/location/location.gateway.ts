import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  WsException,
} from '@nestjs/websockets';
import { JwtService } from '@nestjs/jwt';
import { Server, Socket } from 'socket.io';
import { PrismaService } from 'src/common/prisma/prisma.service';

@WebSocketGateway({
  namespace: '/location',
  cors: {
    origin: process.env.FRONTEND_URL,
  },
})
export class LocationGateway implements OnGatewayConnection {
  @WebSocketServer()
  server!: Server;

  private readonly lastLocations = new Map<string, any>();

  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async handleConnection(client:Socket) {
    try {
      const token = client.handshake.auth.token;

      const payload = await this.jwtService.verifyAsync<{
        sub: string;
        phone: string;
      }>(token);

      client.data.userId = payload.sub;

      await client.join(`owner:${payload.sub}`);
    } catch {
      client.disconnect();
    }
  }

  @SubscribeMessage('watch_user')
  async watchUser(
    @ConnectedSocket() client: any,
    @MessageBody() body: { targetUserId: string },
  ) {
    const targetUser = await this.prisma.user.findUnique({
      where: {
        id: body.targetUserId,
      },
      select: {
        id: true,
      },
    });

    if (!targetUser) {
      throw new WsException('کاربر پیدا نشد');
    }

    await client.join(`watch:${body.targetUserId}`);

    const lastLocation = this.lastLocations.get(body.targetUserId);

    if (lastLocation) {
      client.emit('location_updated', {
        userId: body.targetUserId,
        ...lastLocation,
      });
    }

    return {
      ok: true,
    };
  }

  @SubscribeMessage('stop_watching')
  async stopWatching(
    @ConnectedSocket() client: Socket,
    @MessageBody() body: { targetUserId: string },
  ) {
    await client.leave(`watch:${body.targetUserId}`);

    return {
      ok: true,
    };
  }

  @SubscribeMessage('location_update')
  locationUpdate(
    @ConnectedSocket() client: Socket,
    @MessageBody() body: any,
  ) {
    const userId = client.data.userId;

    if (!userId) {
      throw new WsException('احراز هویت نشده‌اید');
    }

    const location = {
      latitude: body.latitude,
      longitude: body.longitude,
      accuracy: body.accuracy,
      timestamp: body.timestamp,
    };

    this.lastLocations.set(userId, location);

    this.server.to(`watch:${userId}`).emit('location_updated', {
      userId,
      ...location,
    });

    return {
      ok: true,
    };
  }
}
