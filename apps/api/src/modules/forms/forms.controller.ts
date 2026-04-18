import {
  Body,
  Controller,
  Get,
  Headers,
  Ip,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthorizationGuard } from '../../common/auth/authorization.guard';
import { JwtAuthGuard } from '../../common/auth/jwt-auth.guard';
import { RequirePermissions } from '../../common/auth/permissions.decorator';
import { CreateFormDto } from './dto/create-form.dto';
import { ListFormsDto } from './dto/list-forms.dto';
import { SubmitFormDto } from './dto/submit-form.dto';
import { UpdateFormDto } from './dto/update-form.dto';
import { FormsService } from './forms.service';

@Controller()
export class FormsController {
  constructor(private readonly formsService: FormsService) {}

  @UseGuards(JwtAuthGuard, AuthorizationGuard)
  @RequirePermissions('form.read')
  @Get('forms')
  findAll(@Query() query: ListFormsDto) {
    return this.formsService.findAll(query.projectId);
  }

  @UseGuards(JwtAuthGuard, AuthorizationGuard)
  @RequirePermissions('form.read')
  @Get('forms/:id')
  findOne(@Param('id') id: string) {
    return this.formsService.findOne(id);
  }

  @UseGuards(JwtAuthGuard, AuthorizationGuard)
  @RequirePermissions('form.manage')
  @Post('forms')
  create(@Body() dto: CreateFormDto) {
    return this.formsService.create(dto);
  }

  @UseGuards(JwtAuthGuard, AuthorizationGuard)
  @RequirePermissions('form.manage')
  @Patch('forms/:id')
  update(@Param('id') id: string, @Body() dto: UpdateFormDto) {
    return this.formsService.update(id, dto);
  }

  @UseGuards(JwtAuthGuard, AuthorizationGuard)
  @RequirePermissions('submission.read')
  @Get('forms/:id/submissions')
  listSubmissions(@Param('id') id: string) {
    return this.formsService.listSubmissions(id);
  }

  @UseGuards(JwtAuthGuard, AuthorizationGuard)
  @RequirePermissions('submission.manage')
  @Patch('forms/submissions/:submissionId/read')
  markSubmissionAsRead(@Param('submissionId') submissionId: string) {
    return this.formsService.markSubmissionAsRead(submissionId);
  }

  @Post('forms/public/:projectCode/:slug/submissions')
  submitPublicForm(
    @Param('projectCode') projectCode: string,
    @Param('slug') slug: string,
    @Body() dto: SubmitFormDto,
    @Ip() ipAddress: string,
    @Headers('user-agent') userAgent?: string,
  ) {
    return this.formsService.submitPublicForm(projectCode, slug, dto, {
      ipAddress,
      userAgent,
    });
  }

  @Get('forms/public/:projectCode/:slug')
  getPublicForm(
    @Param('projectCode') projectCode: string,
    @Param('slug') slug: string,
  ) {
    return this.formsService.getPublicForm(projectCode, slug);
  }
}
