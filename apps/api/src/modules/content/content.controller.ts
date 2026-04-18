import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ContentStatus } from '@prisma/client';
import { AuthorizationGuard } from '../../common/auth/authorization.guard';
import { JwtAuthGuard } from '../../common/auth/jwt-auth.guard';
import { RequirePermissions } from '../../common/auth/permissions.decorator';
import { ContentService } from './content.service';
import { CreateContentDto } from './dto/create-content.dto';
import { UpdateContentDto } from './dto/update-content.dto';
import { UpdateContentStatusDto } from './dto/update-content-status.dto';

@UseGuards(JwtAuthGuard, AuthorizationGuard)
@Controller('content')
export class ContentController {
  constructor(private readonly contentService: ContentService) {}

  @RequirePermissions('content.read')
  @Get()
  findAll(
    @Query('projectId') projectId?: string,
    @Query('status') status?: ContentStatus,
  ) {
    return this.contentService.findAll(projectId, status);
  }

  @RequirePermissions('content.read')
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.contentService.findOne(id);
  }

  @RequirePermissions('content.read')
  @Get(':id/versions')
  listVersions(@Param('id') id: string) {
    return this.contentService.listVersions(id);
  }

  @RequirePermissions('content.manage')
  @Post()
  create(@Body() dto: CreateContentDto) {
    return this.contentService.create(dto);
  }

  @RequirePermissions('content.manage')
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateContentDto) {
    return this.contentService.update(id, dto);
  }

  @RequirePermissions('content.publish')
  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateContentStatusDto) {
    return this.contentService.updateStatus(id, dto);
  }
}
