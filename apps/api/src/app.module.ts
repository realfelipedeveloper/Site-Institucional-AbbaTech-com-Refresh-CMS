import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { resolve } from 'node:path';
import { AppController } from './app.controller';
import { AuthModule } from './modules/auth/auth.module';
import { ProjectsModule } from './modules/projects/projects.module';
import { UsersModule } from './modules/users/users.module';
import { RolesModule } from './modules/roles/roles.module';
import { SectionsModule } from './modules/sections/sections.module';
import { ContentTypesModule } from './modules/content-types/content-types.module';
import { ContentModule } from './modules/content/content.module';
import { MediaModule } from './modules/media/media.module';
import { FormsModule } from './modules/forms/forms.module';
import { AuditModule } from './modules/audit/audit.module';
import { DatabaseModule } from './database/database.module';
import { PublicController } from './public/public.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: resolve(__dirname, '../../../.env'),
      isGlobal: true,
    }),
    DatabaseModule,
    AuthModule,
    ProjectsModule,
    UsersModule,
    RolesModule,
    SectionsModule,
    ContentTypesModule,
    ContentModule,
    MediaModule,
    FormsModule,
    AuditModule,
  ],
  controllers: [AppController, PublicController],
})
export class AppModule {}
