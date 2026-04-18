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
import { AuthorizationGuard } from '../../common/auth/authorization.guard';
import { JwtAuthGuard } from '../../common/auth/jwt-auth.guard';
import { RequirePermissions } from '../../common/auth/permissions.decorator';
import { ContentTypesService } from './content-types.service';
import { CreateContentTypeDto } from './dto/create-content-type.dto';
import { UpdateContentTypeDto } from './dto/update-content-type.dto';

@UseGuards(JwtAuthGuard, AuthorizationGuard)
@Controller('content-types')
export class ContentTypesController {
  constructor(private readonly contentTypesService: ContentTypesService) {}

  @RequirePermissions('content_type.read')
  @Get()
  findAll(@Query('projectId') projectId?: string) {
    return this.contentTypesService.findAll(projectId);
  }

  @RequirePermissions('content_type.read')
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.contentTypesService.findOne(id);
  }

  @RequirePermissions('content_type.manage')
  @Post()
  create(@Body() dto: CreateContentTypeDto) {
    return this.contentTypesService.create(dto);
  }

  @RequirePermissions('content_type.manage')
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateContentTypeDto) {
    return this.contentTypesService.update(id, dto);
  }
}
