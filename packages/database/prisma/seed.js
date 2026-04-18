const { PrismaClient } = require('@prisma/client');
const { hashSync } = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const permissionCatalog = [
    ['project.read', 'project', 'read'],
    ['project.manage', 'project', 'manage'],
    ['user.read', 'user', 'read'],
    ['user.manage', 'user', 'manage'],
    ['role.read', 'role', 'read'],
    ['role.manage', 'role', 'manage'],
    ['permission.read', 'permission', 'read'],
    ['section.read', 'section', 'read'],
    ['section.manage', 'section', 'manage'],
    ['content_type.read', 'content_type', 'read'],
    ['content_type.manage', 'content_type', 'manage'],
    ['content.read', 'content', 'read'],
    ['content.manage', 'content', 'manage'],
    ['content.publish', 'content', 'publish'],
    ['media.read', 'media', 'read'],
    ['media.manage', 'media', 'manage'],
    ['form.read', 'form', 'read'],
    ['form.manage', 'form', 'manage'],
    ['submission.read', 'submission', 'read'],
    ['submission.manage', 'submission', 'manage'],
  ];

  for (const [code, resource, action] of permissionCatalog) {
    await prisma.permission.upsert({
      where: { code },
      update: { resource, action },
      create: { code, resource, action },
    });
  }

  const project = await prisma.project.upsert({
    where: { code: 'demo' },
    update: {
      name: 'Projeto Demo',
      publicTitle: 'Portal Demo Institucional',
      defaultSeoTitle: 'Portal Demo Institucional',
      defaultSeoDescription:
        'Ambiente de demonstração da nova plataforma de Portal + CMS.',
    },
    create: {
      code: 'demo',
      name: 'Projeto Demo',
      publicTitle: 'Portal Demo Institucional',
      defaultSeoTitle: 'Portal Demo Institucional',
      defaultSeoDescription:
        'Ambiente de demonstração da nova plataforma de Portal + CMS.',
      themeConfigJson: {
        brand: 'demo',
      },
    },
  });

  const adminRole = await prisma.role.upsert({
    where: {
      projectId_code: {
        projectId: project.id,
        code: 'administrator',
      },
    },
    update: {
      name: 'Administrator',
      isSystem: true,
    },
    create: {
      projectId: project.id,
      name: 'Administrator',
      code: 'administrator',
      description: 'Perfil administrativo do projeto demo.',
      isSystem: true,
    },
  });

  const allPermissions = await prisma.permission.findMany({
    select: { id: true },
  });

  await prisma.rolePermission.deleteMany({
    where: { roleId: adminRole.id },
  });

  await prisma.rolePermission.createMany({
    data: allPermissions.map((permission) => ({
      roleId: adminRole.id,
      permissionId: permission.id,
    })),
    skipDuplicates: true,
  });

  const adminUser = await prisma.user.upsert({
    where: {
      projectId_email: {
        projectId: project.id,
        email: 'admin@demo.local',
      },
    },
    update: {
      name: 'Admin Demo',
      username: 'admin',
      status: 'active',
      passwordHash: hashSync('Admin@123456', 12),
    },
    create: {
      projectId: project.id,
      name: 'Admin Demo',
      email: 'admin@demo.local',
      username: 'admin',
      passwordHash: hashSync('Admin@123456', 12),
      status: 'active',
    },
  });

  await prisma.userRole.deleteMany({
    where: {
      roleId: adminRole.id,
      userId: adminUser.id,
    },
  });

  await prisma.userRole.create({
    data: {
      roleId: adminRole.id,
      userId: adminUser.id,
    },
  });

  const homeSection = await prisma.section.upsert({
    where: { id: '11111111-1111-4111-8111-111111111111' },
    update: {
      projectId: project.id,
      name: 'Inicio',
      title: 'Pagina inicial',
      isPublic: true,
      showInMenu: true,
      sortOrder: 0,
    },
    create: {
      id: '11111111-1111-4111-8111-111111111111',
      projectId: project.id,
      name: 'Inicio',
      title: 'Pagina inicial',
      isPublic: true,
      showInMenu: true,
      sortOrder: 0,
    },
  });

  const newsSection = await prisma.section.upsert({
    where: { id: '22222222-2222-4222-8222-222222222222' },
    update: {
      projectId: project.id,
      name: 'Noticias',
      title: 'Noticias e atualizacoes',
      description: 'Ultimas atualizacoes institucionais do projeto demo.',
      isPublic: true,
      showInMenu: true,
      sortOrder: 1,
    },
    create: {
      id: '22222222-2222-4222-8222-222222222222',
      projectId: project.id,
      name: 'Noticias',
      title: 'Noticias e atualizacoes',
      description: 'Ultimas atualizacoes institucionais do projeto demo.',
      isPublic: true,
      showInMenu: true,
      sortOrder: 1,
    },
  });

  const contactSection = await prisma.section.upsert({
    where: { id: '33333333-3333-4333-8333-333333333333' },
    update: {
      projectId: project.id,
      name: 'Contato',
      title: 'Fale conosco',
      description: 'Canal institucional para contato e manifestações.',
      isPublic: true,
      showInMenu: true,
      sortOrder: 2,
    },
    create: {
      id: '33333333-3333-4333-8333-333333333333',
      projectId: project.id,
      name: 'Contato',
      title: 'Fale conosco',
      description: 'Canal institucional para contato e manifestações.',
      isPublic: true,
      showInMenu: true,
      sortOrder: 2,
    },
  });

  await prisma.sectionSlug.deleteMany({
    where: {
      projectId: project.id,
      sectionId: {
        in: [homeSection.id, newsSection.id, contactSection.id],
      },
    },
  });

  await prisma.sectionSlug.createMany({
    data: [
      { projectId: project.id, sectionId: homeSection.id, slug: 'inicio', isPrimary: true },
      { projectId: project.id, sectionId: newsSection.id, slug: 'noticias', isPrimary: true },
      { projectId: project.id, sectionId: contactSection.id, slug: 'contato', isPrimary: true },
    ],
    skipDuplicates: true,
  });

  await prisma.roleSectionScope.deleteMany({
    where: { roleId: adminRole.id },
  });

  await prisma.roleSectionScope.createMany({
    data: [homeSection, newsSection, contactSection].map((section) => ({
      roleId: adminRole.id,
      sectionId: section.id,
      canManage: true,
      canPublish: true,
    })),
    skipDuplicates: true,
  });

  const articleType = await prisma.contentType.upsert({
    where: {
      projectId_slug: {
        projectId: project.id,
        slug: 'article',
      },
    },
    update: {
      name: 'Article',
      status: 'active',
    },
    create: {
      projectId: project.id,
      name: 'Article',
      slug: 'article',
      description: 'Tipo editorial para notícias e páginas de conteúdo.',
      status: 'active',
      supportsListing: true,
      supportsDetail: true,
      supportsExpiration: true,
      supportsTags: true,
      supportsFeaturedImage: true,
    },
  });

  await prisma.contentTypeField.deleteMany({
    where: { contentTypeId: articleType.id },
  });

  await prisma.contentTypeField.createMany({
    data: [
      {
        contentTypeId: articleType.id,
        fieldKey: 'body',
        label: 'Corpo',
        fieldType: 'richtext',
        required: true,
        sortOrder: 0,
        settingsJson: {},
      },
      {
        contentTypeId: articleType.id,
        fieldKey: 'highlight',
        label: 'Destaque',
        fieldType: 'text',
        required: false,
        sortOrder: 1,
        settingsJson: {},
      },
    ],
  });

  const mediaAsset = await prisma.mediaAsset.upsert({
    where: { id: '44444444-4444-4444-8444-444444444444' },
    update: {
      projectId: project.id,
      uploadedByUserId: adminUser.id,
      storagePath: 'demo-cover.svg',
      originalName: 'demo-cover.svg',
      mimeType: 'image/svg+xml',
      sizeBytes: BigInt(1024),
      kind: 'image',
      altText: 'Imagem de capa do projeto demo',
      caption: 'Capa institucional demo',
    },
    create: {
      id: '44444444-4444-4444-8444-444444444444',
      projectId: project.id,
      uploadedByUserId: adminUser.id,
      storageProvider: 'local',
      storagePath: 'demo-cover.svg',
      originalName: 'demo-cover.svg',
      mimeType: 'image/svg+xml',
      sizeBytes: BigInt(1024),
      kind: 'image',
      altText: 'Imagem de capa do projeto demo',
      caption: 'Capa institucional demo',
      checksum: 'demo-static-checksum',
    },
  });

  const contentItem = await prisma.contentItem.upsert({
    where: {
      projectId_slug: {
        projectId: project.id,
        slug: 'lancamento-da-plataforma-demo',
      },
    },
    update: {
      contentTypeId: articleType.id,
      title: 'Lancamento da plataforma demo',
      summary: 'A nova plataforma já roda com portal público, CMS e módulos institucionais.',
      body: `A plataforma demo consolida o novo stack institucional.\n\nEla já possui CMS administrativo, portal público, publicação editorial, mídia e formulários.`,
      status: 'published',
      publishedAt: new Date(),
      isFeatured: true,
      featuredMediaId: mediaAsset.id,
      ownerUserId: adminUser.id,
      authorUserId: adminUser.id,
      customFieldsJson: {
        highlight: 'Primeira entrega fim a fim disponível',
      },
    },
    create: {
      projectId: project.id,
      contentTypeId: articleType.id,
      authorUserId: adminUser.id,
      ownerUserId: adminUser.id,
      status: 'published',
      title: 'Lancamento da plataforma demo',
      slug: 'lancamento-da-plataforma-demo',
      summary: 'A nova plataforma já roda com portal público, CMS e módulos institucionais.',
      body: `A plataforma demo consolida o novo stack institucional.\n\nEla já possui CMS administrativo, portal público, publicação editorial, mídia e formulários.`,
      seoTitle: 'Lançamento da plataforma demo',
      seoDescription: 'Primeira entrega pública da nova plataforma institucional.',
      featuredMediaId: mediaAsset.id,
      customFieldsJson: {
        highlight: 'Primeira entrega fim a fim disponível',
      },
      publishedAt: new Date(),
      isFeatured: true,
    },
  });

  await prisma.contentSection.deleteMany({
    where: {
      contentItemId: contentItem.id,
    },
  });

  await prisma.contentSection.createMany({
    data: [
      { contentItemId: contentItem.id, sectionId: homeSection.id, isPrimary: false },
      { contentItemId: contentItem.id, sectionId: newsSection.id, isPrimary: true },
    ],
  });

  const maxVersion =
    (await prisma.contentVersion.aggregate({
      where: { contentItemId: contentItem.id },
      _max: { versionNumber: true },
    }))._max.versionNumber ?? 0;

  if (maxVersion === 0) {
    await prisma.contentVersion.create({
      data: {
        contentItemId: contentItem.id,
        versionNumber: 1,
        createdByUserId: adminUser.id,
        snapshotJson: {
          capturedAt: new Date().toISOString(),
          payload: {
            title: contentItem.title,
            slug: contentItem.slug,
            status: contentItem.status,
          },
        },
      },
    });
  }

  const contactForm = await prisma.formDefinition.upsert({
    where: {
      projectId_slug: {
        projectId: project.id,
        slug: 'contato',
      },
    },
    update: {
      name: 'Contato',
      status: 'active',
      successMessage: 'Recebemos sua mensagem e retornaremos em breve.',
      notificationEmail: 'contato@demo.local',
    },
    create: {
      projectId: project.id,
      name: 'Contato',
      slug: 'contato',
      status: 'active',
      successMessage: 'Recebemos sua mensagem e retornaremos em breve.',
      notificationEmail: 'contato@demo.local',
    },
  });

  await prisma.formField.deleteMany({
    where: { formDefinitionId: contactForm.id },
  });

  await prisma.formField.createMany({
    data: [
      {
        formDefinitionId: contactForm.id,
        fieldKey: 'name',
        label: 'Nome',
        fieldType: 'text',
        required: true,
        sortOrder: 0,
        settingsJson: {},
      },
      {
        formDefinitionId: contactForm.id,
        fieldKey: 'email',
        label: 'E-mail',
        fieldType: 'text',
        required: true,
        sortOrder: 1,
        settingsJson: {},
      },
      {
        formDefinitionId: contactForm.id,
        fieldKey: 'message',
        label: 'Mensagem',
        fieldType: 'textarea',
        required: true,
        sortOrder: 2,
        settingsJson: {},
      },
    ],
  });

  await prisma.formSubmission.create({
    data: {
      formDefinitionId: contactForm.id,
      payloadJson: {
        name: 'Visitante Demo',
        email: 'visitante@example.com',
        message: 'Mensagem inicial de demonstração da plataforma.',
      },
      ipAddress: '127.0.0.1',
      userAgent: 'seed-script',
      readAt: new Date(),
    },
  });

  console.log('Seed concluído.');
  console.log('Projeto:', project.code);
  console.log('Login admin:', 'admin@demo.local');
  console.log('Senha admin:', 'Admin@123456');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
