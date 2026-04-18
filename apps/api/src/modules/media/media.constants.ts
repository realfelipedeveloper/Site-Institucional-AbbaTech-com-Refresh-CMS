import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

export const mediaUploadDirectory = join(process.cwd(), 'uploads');

export function ensureMediaUploadDirectory() {
  if (!existsSync(mediaUploadDirectory)) {
    mkdirSync(mediaUploadDirectory, { recursive: true });
  }
}
