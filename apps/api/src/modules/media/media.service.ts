import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MediaKind } from '@prisma/client';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { extname } from 'node:path';
import { PrismaService } from '../../database/prisma.service';
import { AuthenticatedUser } from '../../common/auth/authenticated-user.type';
import { UploadMediaDto } from './dto/upload-media.dto';

@Injectable()
export class MediaService {
  constructor(private readonly prisma: PrismaService) {}

  list(projectId?: string) {
    return this.prisma.mediaAsset.findMany({
      where: projectId ? { projectId } : undefined,
      orderBy: {
        createdAt: 'desc',
      },
    }).then((items) => items.map((item) => this.serializeMedia(item)));
  }

  async upload(
    dto: UploadMediaDto,
    file: Express.Multer.File | undefined,
    user: AuthenticatedUser,
  ) {
    if (!file) {
      throw new BadRequestException('Arquivo de upload nao informado.');
    }

    if (dto.projectId !== user.projectId) {
      throw new BadRequestException('O upload deve ser feito no mesmo projeto do usuario autenticado.');
    }

    const project = await this.prisma.project.findUnique({
      where: {
        id: dto.projectId,
      },
      select: {
        id: true,
      },
    });

    if (!project) {
      throw new NotFoundException('Projeto nao encontrado para o upload.');
    }

    const checksum = createHash('sha256').update(readFileSync(file.path)).digest('hex');

    const mediaAsset = await this.prisma.mediaAsset.create({
      data: {
        projectId: dto.projectId,
        uploadedByUserId: user.sub,
        storageProvider: 'local',
        storagePath: file.filename,
        originalName: file.originalname,
        mimeType: file.mimetype,
        sizeBytes: BigInt(file.size),
        kind: dto.kind ?? this.inferKind(file.mimetype, file.originalname),
        altText: dto.altText,
        caption: dto.caption,
        checksum,
      },
    });

    return this.serializeMedia(mediaAsset);
  }

  private inferKind(mimeType: string, originalName: string): MediaKind {
    if (mimeType.startsWith('image/')) {
      return MediaKind.image;
    }

    if (mimeType.startsWith('video/')) {
      return MediaKind.video;
    }

    if (mimeType.startsWith('audio/')) {
      return MediaKind.audio;
    }

    const extension = extname(originalName).toLowerCase();
    if (['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx'].includes(extension)) {
      return MediaKind.document;
    }

    return MediaKind.other;
  }

  private serializeMedia(item: {
    id: string;
    projectId: string;
    uploadedByUserId: string | null;
    storageProvider: string;
    storagePath: string;
    originalName: string;
    mimeType: string;
    sizeBytes: bigint;
    width: number | null;
    height: number | null;
    kind: MediaKind;
    altText: string | null;
    caption: string | null;
    checksum: string | null;
    createdAt: Date;
  }) {
    return {
      ...item,
      sizeBytes: item.sizeBytes.toString(),
      publicUrl: `/uploads/${item.storagePath}`,
    };
  }
}
