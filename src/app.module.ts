import { Module } from '@nestjs/common';
import { PrismaModule } from './common/prisma/prisma.module';
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { LocationModule } from './modules/location/location.module';

@Module({
  imports: [PrismaModule, AuthModule, UsersModule, LocationModule],
})
export class AppModule {}
