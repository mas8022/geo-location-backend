import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/common/prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async search(phone: string, currentUserId: string) {
    if (!phone || phone.length < 3) {
      return [];
    }

    

    const user = await this.prisma.user.findMany({
      where: {
        phone: { 
          contains: phone,
        },
        NOT: {
          id: currentUserId,
        },
      },
      select: {
        id: true,
        phone: true,
      },
      take: 5,
    });

    return user;
  }

  async findOne(id: string) {
    return await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        phone: true,
      },
    });
  }
}
