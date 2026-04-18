import { SetMetadata } from '@nestjs/common';

export type SectionScopeMode = 'manage' | 'publish';
export type SectionScopeSource = 'body' | 'param' | 'query';

export type SectionScopeRequirement = {
  mode: SectionScopeMode;
  source?: SectionScopeSource;
  key?: string;
};

export const REQUIRED_SECTION_SCOPE_KEY = 'required_section_scope';

export const RequireSectionScope = (requirement: SectionScopeRequirement) =>
  SetMetadata(REQUIRED_SECTION_SCOPE_KEY, requirement);
