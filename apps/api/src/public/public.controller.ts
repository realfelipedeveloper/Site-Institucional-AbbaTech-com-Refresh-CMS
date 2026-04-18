import { Controller, Get, Param } from '@nestjs/common';
import { ContentService } from '../modules/content/content.service';
import { SectionsService } from '../modules/sections/sections.service';

@Controller('public')
export class PublicController {
  constructor(
    private readonly sectionsService: SectionsService,
    private readonly contentService: ContentService,
  ) {}

  @Get(':projectCode/landing')
  getLanding(@Param('projectCode') projectCode: string) {
    return this.contentService.getPublicLanding(projectCode);
  }

  @Get(':projectCode/navigation')
  getNavigation(@Param('projectCode') projectCode: string) {
    return this.sectionsService.getPublicNavigation(projectCode);
  }

  @Get(':projectCode/sections/:slug')
  getSection(
    @Param('projectCode') projectCode: string,
    @Param('slug') slug: string,
  ) {
    return this.sectionsService.getPublicSection(projectCode, slug);
  }

  @Get(':projectCode/content/:slug')
  getContent(
    @Param('projectCode') projectCode: string,
    @Param('slug') slug: string,
  ) {
    return this.contentService.getPublicContent(projectCode, slug);
  }
}
