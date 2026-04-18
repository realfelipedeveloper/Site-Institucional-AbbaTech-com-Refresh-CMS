import {
  Controller,
  Get,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  Body,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'node:path';
import { AuthorizationGuard } from '../../common/auth/authorization.guard';
import { CurrentUser } from '../../common/auth/current-user.decorator';
import { JwtAuthGuard } from '../../common/auth/jwt-auth.guard';
import { RequirePermissions } from '../../common/auth/permissions.decorator';
import { AuthenticatedUser } from '../../common/auth/authenticated-user.type';
import { ensureMediaUploadDirectory, mediaUploadDirectory } from './media.constants';
import { ListMediaDto } from './dto/list-media.dto';
import { UploadMediaDto } from './dto/upload-media.dto';
import { MediaService } from './media.service';

ensureMediaUploadDirectory();

@UseGuards(JwtAuthGuard, AuthorizationGuard)
@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @RequirePermissions('media.read')
  @Get()
  findAll(@Query() query: ListMediaDto) {
    return this.mediaService.list(query.projectId);
  }

  @RequirePermissions('media.manage')
  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: mediaUploadDirectory,
        filename: (_req, file, callback) => {
          const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1_000_000)}`;
          callback(null, `${uniqueSuffix}${extname(file.originalname).toLowerCase()}`);
        },
      }),
      limits: {
        fileSize: 10 * 1024 * 1024,
      },
    }),
  )
  upload(
    @Body() dto: UploadMediaDto,
    @UploadedFile() file: Express.Multer.File | undefined,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.mediaService.upload(dto, file, user);
  }
}
